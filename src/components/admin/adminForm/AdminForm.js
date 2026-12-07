import { useState, useEffect } from 'react';
import { Form, Button, Modal, ButtonGroup, Dropdown } from 'react-bootstrap';
import {
    FaBold,
    FaItalic,
    FaUnderline,
    FaStrikethrough,
    FaCode,
    FaTerminal,
    FaHeading,
    FaListUl,
    FaListOl,
    FaQuoteRight,
    FaMinus,
    FaUndo,
    FaRedo,
    FaLink,
    FaUnlink,
    FaImage,
    FaPaperclip,
    FaEraser
} from 'react-icons/fa';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Heading from '@tiptap/extension-heading';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import { marked } from 'marked';
import TurndownService from 'turndown';
import styles from './AdminForm.module.css';

const escapeHtml = (value) =>
    String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

const htmlToMarkdown = (html) => {
    const turndown = new TurndownService({
        headingStyle: 'atx',
        codeBlockStyle: 'fenced',
        bulletListMarker: '-',
    });
    return turndown.turndown(html || '');
};

const markdownToHtml = (markdown) => marked.parse(markdown || '');

const padDatePart = (value) => String(value).padStart(2, '0');

const toDateTimeLocal = (value) => {
    const date = value ? new Date(value) : new Date();
    if (Number.isNaN(date.getTime())) {
        return toDateTimeLocal();
    }
    return `${date.getFullYear()}-${padDatePart(date.getMonth() + 1)}-${padDatePart(date.getDate())}T${padDatePart(date.getHours())}:${padDatePart(date.getMinutes())}`;
};

const AdminForm = ({ show, onHide, onSubmit, initialData, fields }) => {
    const [formData, setFormData] = useState({});
    const [uploading, setUploading] = useState(false);
    const [mode, setMode] = useState('visual');
    const [htmlSource, setHtmlSource] = useState('');
    const [markdownSource, setMarkdownSource] = useState('');

    const richtextField = fields.find((field) => field.type === 'richtext');
    const richtextKey = richtextField?.key || 'description';

    const editor = useEditor({
        extensions: [
            StarterKit,
            Heading.configure({ levels: [1, 2, 3, 4, 5, 6] }),
            Image.configure({
                inline: false,
                allowBase64: false,
                HTMLAttributes: {
                    class: styles.editorImage,
                },
            }),
            Link.configure({
                openOnClick: false,
                autolink: true,
                linkOnPaste: true,
                HTMLAttributes: {
                    rel: 'noopener noreferrer',
                    target: '_blank',
                    class: styles.editorLink,
                },
            }),
            Underline,
            Placeholder.configure({
                placeholder: 'Start writing your post…',
            }),
        ],
        content: initialData?.[richtextKey] || '',
        editorProps: {
            attributes: {
                class: styles.proseMirror,
            },
        },
        onUpdate: ({ editor }) => {
            const html = editor.getHTML();
            setFormData((prev) => ({ ...prev, [richtextKey]: html }));
            setHtmlSource(html);
        },
    });

    useEffect(() => {
        const defaultData = {};
        fields.forEach((field) => {
            const initialValue = initialData?.[field.key];
            if (field.type === 'datetime') {
                defaultData[field.key] = initialValue || new Date().toISOString();
            } else if (initialValue === undefined || initialValue === null) {
                defaultData[field.key] = field.defaultValue !== undefined ? field.defaultValue : '';
            } else {
                defaultData[field.key] = initialValue;
            }
        });
        setFormData(defaultData);
    }, [initialData, fields]);

    useEffect(() => {
        if (!editor) return;
        const content = initialData?.[richtextKey] || '';
        editor.commands.setContent(content, false);
        setHtmlSource(content);
        setMarkdownSource(htmlToMarkdown(content));
        setMode('visual');
    }, [editor, initialData, richtextKey]);

    useEffect(() => {
        if (!editor || mode !== 'visual') return;

        const editorElement = editor.view.dom;

        const handleDragOver = (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
            editorElement.classList.add(styles.dragOver);
        };

        const handleDragEnter = (e) => {
            e.preventDefault();
            editorElement.classList.add(styles.dragOver);
        };

        const handleDragLeave = () => {
            editorElement.classList.remove(styles.dragOver);
        };

        const handleDrop = async (e) => {
            e.preventDefault();
            editorElement.classList.remove(styles.dragOver);
            const files = Array.from(e.dataTransfer.files || []);
            if (!files.length) return;

            setUploading(true);
            try {
                for (const file of files) {
                    const data = await uploadFile(file);
                    if (data.isImage) {
                        editor.chain().focus().setImage({ src: data.filePath, alt: file.name }).run();
                    } else {
                        insertAttachment(data);
                    }
                }
            } catch (error) {
                alert('Error uploading file: ' + error.message);
            } finally {
                setUploading(false);
            }
        };

        editorElement.addEventListener('dragover', handleDragOver);
        editorElement.addEventListener('dragenter', handleDragEnter);
        editorElement.addEventListener('dragleave', handleDragLeave);
        editorElement.addEventListener('drop', handleDrop);

        return () => {
            editorElement.removeEventListener('dragover', handleDragOver);
            editorElement.removeEventListener('dragenter', handleDragEnter);
            editorElement.removeEventListener('dragleave', handleDragLeave);
            editorElement.removeEventListener('drop', handleDrop);
        };
    }, [editor, mode]);

    const uploadFile = async (file) => {
        const data = new FormData();
        data.append('image', file);

        const res = await fetch('/api/upload_s3', {
            method: 'POST',
            body: data,
        });

        if (!res.ok) {
            const errorData = await res.json().catch(() => ({}));
            throw new Error(errorData.error || 'Upload failed');
        }

        return res.json();
    };

    const insertAttachment = (data) => {
        const name = escapeHtml(data.fileName || 'attachment');
        const url = escapeHtml(data.filePath);
        const html = `<p>Attachment: <a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a></p>`;
        editor.chain().focus().insertContent(html).run();
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleImageUpload = async (e, fieldKey = null) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const data = await uploadFile(file);
            if (fieldKey) {
                setFormData((prev) => ({ ...prev, [fieldKey]: data.filePath }));
            } else {
                editor.chain().focus().setImage({ src: data.filePath, alt: file.name }).run();
            }
        } catch (error) {
            alert('Error uploading image: ' + error.message);
        } finally {
            e.target.value = '';
            setUploading(false);
        }
    };

    const handleAttachmentUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const data = await uploadFile(file);
            if (data.isImage) {
                editor.chain().focus().setImage({ src: data.filePath, alt: file.name }).run();
            } else {
                insertAttachment(data);
            }
        } catch (error) {
            alert('Error uploading file: ' + error.message);
        } finally {
            e.target.value = '';
            setUploading(false);
        }
    };

    const handleModeChange = (nextMode) => {
        if (!editor || nextMode === mode) return;

        if (mode === 'visual') {
            const html = editor.getHTML();
            setHtmlSource(html);
            if (nextMode === 'markdown') {
                setMarkdownSource(htmlToMarkdown(html));
            }
        } else if (mode === 'html') {
            editor.commands.setContent(htmlSource || '', false);
            setFormData((prev) => ({ ...prev, [richtextKey]: htmlSource || '' }));
            if (nextMode === 'markdown') {
                setMarkdownSource(htmlToMarkdown(htmlSource || ''));
            }
        } else if (mode === 'markdown') {
            const html = markdownToHtml(markdownSource);
            editor.commands.setContent(html, false);
            setFormData((prev) => ({ ...prev, [richtextKey]: html }));
            setHtmlSource(html);
        }

        setMode(nextMode);
    };

    const setLink = () => {
        if (!editor) return;
        const previousUrl = editor.getAttributes('link').href;
        const url = window.prompt('Link URL', previousUrl || 'https://');
        if (url === null) return;
        if (url.trim() === '') {
            editor.chain().focus().extendMarkRange('link').unsetLink().run();
            return;
        }
        editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run();
    };

    const getFinalHtml = () => {
        if (mode === 'html') return htmlSource;
        if (mode === 'markdown') return markdownToHtml(markdownSource);
        return editor ? editor.getHTML() : formData[richtextKey] || '';
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = { ...formData, [richtextKey]: getFinalHtml() };

        fields.forEach((field) => {
            if (field.type === 'datetime' && payload[field.key]) {
                const date = new Date(payload[field.key]);
                if (!Number.isNaN(date.getTime())) {
                    payload[field.key] = date.toISOString();
                }
            } else if (field.type === 'number') {
                const value = payload[field.key];
                payload[field.key] = value === '' || value === null || value === undefined
                    ? null
                    : Number(value);
            }
        });

        onSubmit(payload);
        onHide();
    };

    const renderRichTextToolbar = () => {
        if (!editor) return null;

        return (
            <div className={styles.tiptapToolbar}>
                <ButtonGroup size="sm" className={styles.toolbarGroup}>
                    <Button
                        type="button"
                        variant="light"
                        className={styles.toolbarButton}
                        onClick={() => editor.chain().focus().undo().run()}
                        disabled={!editor.can().undo()}
                        title="Undo"
                    >
                        <FaUndo />
                    </Button>
                    <Button
                        type="button"
                        variant="light"
                        className={styles.toolbarButton}
                        onClick={() => editor.chain().focus().redo().run()}
                        disabled={!editor.can().redo()}
                        title="Redo"
                    >
                        <FaRedo />
                    </Button>
                </ButtonGroup>

                <Dropdown as={ButtonGroup} size="sm" className={styles.toolbarGroup}>
                    <Dropdown.Toggle variant="light" className={styles.toolbarButton} title="Heading">
                        <FaHeading />
                    </Dropdown.Toggle>
                    <Dropdown.Menu>
                        <Dropdown.Item onClick={() => editor.chain().focus().setParagraph().run()}>
                            Paragraph
                        </Dropdown.Item>
                        {[1, 2, 3, 4].map((level) => (
                            <Dropdown.Item
                                key={level}
                                active={editor.isActive('heading', { level })}
                                onClick={() => editor.chain().focus().toggleHeading({ level }).run()}
                            >
                                Heading {level}
                            </Dropdown.Item>
                        ))}
                    </Dropdown.Menu>
                </Dropdown>

                <ButtonGroup size="sm" className={styles.toolbarGroup}>
                    <Button
                        type="button"
                        variant="light"
                        className={`${styles.toolbarButton} ${editor.isActive('bold') ? styles.active : ''}`}
                        onClick={() => editor.chain().focus().toggleBold().run()}
                        title="Bold"
                    >
                        <FaBold />
                    </Button>
                    <Button
                        type="button"
                        variant="light"
                        className={`${styles.toolbarButton} ${editor.isActive('italic') ? styles.active : ''}`}
                        onClick={() => editor.chain().focus().toggleItalic().run()}
                        title="Italic"
                    >
                        <FaItalic />
                    </Button>
                    <Button
                        type="button"
                        variant="light"
                        className={`${styles.toolbarButton} ${editor.isActive('underline') ? styles.active : ''}`}
                        onClick={() => editor.chain().focus().toggleUnderline().run()}
                        title="Underline"
                    >
                        <FaUnderline />
                    </Button>
                    <Button
                        type="button"
                        variant="light"
                        className={`${styles.toolbarButton} ${editor.isActive('strike') ? styles.active : ''}`}
                        onClick={() => editor.chain().focus().toggleStrike().run()}
                        title="Strikethrough"
                    >
                        <FaStrikethrough />
                    </Button>
                    <Button
                        type="button"
                        variant="light"
                        className={`${styles.toolbarButton} ${editor.isActive('code') ? styles.active : ''}`}
                        onClick={() => editor.chain().focus().toggleCode().run()}
                        title="Inline code"
                    >
                        <FaCode />
                    </Button>
                </ButtonGroup>

                <ButtonGroup size="sm" className={styles.toolbarGroup}>
                    <Button
                        type="button"
                        variant="light"
                        className={`${styles.toolbarButton} ${editor.isActive('bulletList') ? styles.active : ''}`}
                        onClick={() => editor.chain().focus().toggleBulletList().run()}
                        title="Bullet list"
                    >
                        <FaListUl />
                    </Button>
                    <Button
                        type="button"
                        variant="light"
                        className={`${styles.toolbarButton} ${editor.isActive('orderedList') ? styles.active : ''}`}
                        onClick={() => editor.chain().focus().toggleOrderedList().run()}
                        title="Numbered list"
                    >
                        <FaListOl />
                    </Button>
                    <Button
                        type="button"
                        variant="light"
                        className={`${styles.toolbarButton} ${editor.isActive('blockquote') ? styles.active : ''}`}
                        onClick={() => editor.chain().focus().toggleBlockquote().run()}
                        title="Quote"
                    >
                        <FaQuoteRight />
                    </Button>
                    <Button
                        type="button"
                        variant="light"
                        className={`${styles.toolbarButton} ${editor.isActive('codeBlock') ? styles.active : ''}`}
                        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                        title="Code block"
                    >
                        <FaTerminal />
                    </Button>
                    <Button
                        type="button"
                        variant="light"
                        className={styles.toolbarButton}
                        onClick={() => editor.chain().focus().setHorizontalRule().run()}
                        title="Horizontal rule"
                    >
                        <FaMinus />
                    </Button>
                </ButtonGroup>

                <ButtonGroup size="sm" className={styles.toolbarGroup}>
                    <Button
                        type="button"
                        variant="light"
                        className={`${styles.toolbarButton} ${editor.isActive('link') ? styles.active : ''}`}
                        onClick={setLink}
                        title="Add or edit link"
                    >
                        <FaLink />
                    </Button>
                    <Button
                        type="button"
                        variant="light"
                        className={styles.toolbarButton}
                        onClick={() => editor.chain().focus().unsetLink().run()}
                        disabled={!editor.isActive('link')}
                        title="Remove link"
                    >
                        <FaUnlink />
                    </Button>
                </ButtonGroup>

                <ButtonGroup size="sm" className={styles.toolbarGroup}>
                    <Button
                        type="button"
                        variant="light"
                        className={styles.toolbarButton}
                        as="label"
                        disabled={uploading}
                        title="Insert image"
                    >
                        <input
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={(e) => handleImageUpload(e)}
                        />
                        <FaImage />
                    </Button>
                    <Button
                        type="button"
                        variant="light"
                        className={styles.toolbarButton}
                        as="label"
                        disabled={uploading}
                        title="Attach file"
                    >
                        <input
                            type="file"
                            style={{ display: 'none' }}
                            onChange={handleAttachmentUpload}
                        />
                        <FaPaperclip />
                    </Button>
                    <Button
                        type="button"
                        variant="light"
                        className={styles.toolbarButton}
                        onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
                        title="Clear formatting"
                    >
                        <FaEraser />
                    </Button>
                </ButtonGroup>
            </div>
        );
    };

    if (!editor) return null;

    return (
        <Modal
            show={show}
            onHide={onHide}
            centered
            size="lg"
            dialogClassName={styles.formModal}
        >
            <Modal.Header closeButton className={styles.modalHeader}>
                <Modal.Title className={styles.modalTitle}>
                    {initialData ? 'Edit Item' : 'Add Item'}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className={styles.formContainer}>
                <Form onSubmit={handleSubmit}>
                    {fields.map((field) => (
                        <Form.Group
                            key={field.key}
                            className="mb-3"
                            controlId={field.key}
                        >
                            <Form.Label>
                                {field.label}
                                {field.required && (
                                    <span className={styles.requiredMark} aria-hidden="true">
                                        {' '}*
                                    </span>
                                )}
                            </Form.Label>
                            {field.type === 'richtext' ? (
                                <div className={styles.tiptapContainer}>
                                    <div className={styles.editorModeBar}>
                                        <ButtonGroup size="sm">
                                            {['visual', 'html', 'markdown'].map((option) => (
                                                <Button
                                                    key={option}
                                                    type="button"
                                                    variant={mode === option ? 'primary' : 'light'}
                                                    className={styles.modeButton}
                                                    onClick={() => handleModeChange(option)}
                                                >
                                                    {option === 'html'
                                                        ? 'HTML'
                                                        : option.charAt(0).toUpperCase() + option.slice(1)}
                                                </Button>
                                            ))}
                                        </ButtonGroup>
                                        {uploading && (
                                            <span className={styles.uploadingHint}>Uploading…</span>
                                        )}
                                    </div>
                                    {mode === 'visual' ? (
                                        <>
                                            {renderRichTextToolbar()}
                                            <div className={styles.tiptapEditor}>
                                                <EditorContent editor={editor} />
                                            </div>
                                        </>
                                    ) : (
                                        <textarea
                                            className={styles.sourceEditor}
                                            value={mode === 'html' ? htmlSource : markdownSource}
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                if (mode === 'html') {
                                                    setHtmlSource(value);
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        [richtextKey]: value,
                                                    }));
                                                } else {
                                                    setMarkdownSource(value);
                                                }
                                            }}
                                            spellCheck={false}
                                        />
                                    )}
                                </div>
                            ) : field.type === 'datetime' ? (
                                <Form.Control
                                    type="datetime-local"
                                    name={field.key}
                                    value={toDateTimeLocal(formData[field.key])}
                                    onChange={handleChange}
                                    required={field.required}
                                />
                            ) : field.type === 'select' ? (
                                <Form.Select
                                    name={field.key}
                                    value={formData[field.key] ?? ''}
                                    onChange={handleChange}
                                    required={field.required}
                                >
                                    {field.options?.map((option) => {
                                        const value = typeof option === 'string' ? option : option.value;
                                        const label = typeof option === 'string' ? option : option.label;
                                        return (
                                            <option key={value} value={value}>
                                                {label}
                                            </option>
                                        );
                                    })}
                                </Form.Select>
                            ) : field.type === 'file' ? (
                                <div className={styles.fileUploadGroup}>
                                    <Form.Control
                                        type="file"
                                        name={field.key}
                                        onChange={(e) => handleImageUpload(e, field.key)}
                                        accept="image/*"
                                        disabled={uploading}
                                        className="mb-2"
                                    />
                                    {formData[field.key] && (
                                        <img
                                            src={formData[field.key]}
                                            alt="Preview"
                                            className={styles.imagePreview}
                                        />
                                    )}
                                    {uploading && (
                                        <div className={styles.uploadProgress}>
                                            Uploading...
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <Form.Control
                                    type={field.type || 'text'}
                                    name={field.key}
                                    value={formData[field.key] ?? ''}
                                    onChange={handleChange}
                                    required={field.required}
                                    placeholder={field.placeholder}
                                    min={field.min}
                                    max={field.max}
                                    step={field.step}
                                />
                            )}
                            {field.hint && (
                                <Form.Text className={styles.fieldHint}>{field.hint}</Form.Text>
                            )}
                            {field.preview === 'image' && formData[field.key] && (
                                <div className={styles.urlPreview}>
                                    <img src={formData[field.key]} alt="Preview" />
                                </div>
                            )}
                        </Form.Group>
                    ))}
                    <div className={styles.actionButtons}>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={onHide}
                            disabled={uploading}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="primary"
                            type="submit"
                            disabled={uploading}
                        >
                            Save
                        </Button>
                    </div>
                </Form>
            </Modal.Body>
        </Modal>
    );
};

export default AdminForm;
