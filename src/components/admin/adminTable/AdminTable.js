import { Table, Button, Spinner } from 'react-bootstrap';
import { FaEdit, FaTrash, FaInbox, FaExternalLinkAlt } from 'react-icons/fa';
import styles from './AdminTable.module.css';

const LANGUAGE_LABELS = {
    'en-US': 'English',
    'si-LK': 'Sinhala',
    'vi-VN': 'Vietnamese',
};

const IMAGE_KEY = /image|thumbnail|avatar|photo|picture/i;

const stripHtml = (value) =>
    String(value || '')
        .replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

const isImageField = (field) => field.type === 'file' || IMAGE_KEY.test(field.key || '');

const isExternalLink = (value) => /^https?:\/\//i.test(String(value || ''));

function CellValue({ field, item }) {
    const value = item[field.key];

    if (field.render) {
        return field.render(value, item);
    }

    if (value === null || value === undefined || value === '') {
        return <span className={styles.muted}>—</span>;
    }

    if (isImageField(field)) {
        return (
            <img
                src={value}
                alt=""
                className={styles.thumbnail}
                loading="lazy"
                onError={(event) => {
                    event.currentTarget.style.display = 'none';
                }}
            />
        );
    }

    if (field.key === 'status') {
        const status = String(value).toLowerCase();
        return (
            <span
                className={`${styles.badge} ${
                    status === 'published' ? styles.badgeSuccess : styles.badgeMuted
                }`}
            >
                {status === 'published' ? 'Published' : 'Draft'}
            </span>
        );
    }

    if (field.key === 'lang') {
        return <span className={styles.langBadge}>{LANGUAGE_LABELS[value] || value}</span>;
    }

    if (typeof value === 'object') {
        return <span className={styles.muted}>{JSON.stringify(value)}</span>;
    }

    const text = String(value);
    const clean = field.type === 'richtext' ? stripHtml(text) : text;
    const truncated = clean.length > 90 ? `${clean.slice(0, 90)}…` : clean;

    if (isExternalLink(text) && (field.key === 'link' || field.key === 'video')) {
        return (
            <a
                className={styles.link}
                href={text}
                target="_blank"
                rel="noopener noreferrer"
                title={text}
            >
                {truncated} <FaExternalLinkAlt />
            </a>
        );
    }

    return (
        <span title={clean} className={field.type === 'richtext' ? styles.muted : undefined}>
            {truncated}
        </span>
    );
}

const AdminTable = ({
    items = [],
    fields = [],
    onEdit,
    onDelete,
    loading,
    onAdd,
    emptyTitle = 'No items found',
    emptyDescription = 'There are no items in this section yet.',
}) => {
    if (loading) {
        return (
            <div className={styles.loadingContainer}>
                <Spinner animation="border" variant="primary" />
                <p className="mt-2">Loading data…</p>
            </div>
        );
    }

    if (!Array.isArray(items) || items.length === 0) {
        return (
            <div className={styles.emptyState}>
                <span className={styles.emptyIcon}>
                    <FaInbox />
                </span>
                <h4>{emptyTitle}</h4>
                <p>{emptyDescription}</p>
                {onAdd && (
                    <Button variant="primary" onClick={onAdd}>
                        Add your first item
                    </Button>
                )}
            </div>
        );
    }

    const displayFields = fields.filter((field) => !field.hideInTable);

    return (
        <div className={styles.tableWrapper}>
            <Table hover responsive className={styles.adminTable}>
                <thead className={styles.tableHeader}>
                    <tr>
                        {displayFields.map((field) => (
                            <th key={field.key}>{field.label}</th>
                        ))}
                        <th className={styles.actionsHeader}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map((item) => (
                        <tr key={item.id} className={styles.tableRow}>
                            {displayFields.map((field) => (
                                <td key={field.key} className={styles.tableCell}>
                                    <CellValue field={field} item={item} />
                                </td>
                            ))}
                            <td className={styles.actionCell}>
                                <div className={styles.actionButtons}>
                                    <Button
                                        variant="outline-primary"
                                        size="sm"
                                        className={styles.actionButton}
                                        onClick={() => onEdit(item)}
                                        title="Edit"
                                        aria-label="Edit item"
                                    >
                                        <FaEdit />
                                    </Button>
                                    <Button
                                        variant="outline-danger"
                                        size="sm"
                                        className={styles.actionButton}
                                        onClick={() => onDelete(item.id)}
                                        title="Delete"
                                        aria-label="Delete item"
                                    >
                                        <FaTrash />
                                    </Button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </div>
    );
};

export default AdminTable;
