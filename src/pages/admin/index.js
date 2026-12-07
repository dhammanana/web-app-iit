import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { adminAuthMiddleware } from '../../middleware/auth';

import {
    Container,
    Row,
    Col,
    Nav,
    Navbar,
    Button,
    Modal,
    Form,
    Dropdown,
    Alert,
    Spinner
} from 'react-bootstrap';
import {
    FaBullseye,
    FaCreditCard,
    FaCompass,
    FaBookOpen,
    FaYoutube,
    FaQuestionCircle,
    FaMedkit,
    FaNewspaper,
    FaEye,
    FaComments,
    FaBars,
    FaChalkboardTeacher,
    FaUser,
    FaLock,
    FaSignOutAlt,
    FaRemoveFormat,
    FaBroom,
    FaGift,
    FaSearch,
    FaPlus
} from 'react-icons/fa';
import styles from './AdminDashboard.module.css';
import AdminTable from '../../components/admin/adminTable/AdminTable';
import AdminForm from '../../components/admin/adminForm/AdminForm';

const languageOptions = [
    { value: '', label: 'All languages' },
    { value: 'en-US', label: 'English' },
    { value: 'si-LK', label: 'Sinhala' },
    { value: 'vi-VN', label: 'Vietnamese' },
];

const courseLanguageOptions = [
    { value: 'en-US', label: 'English' },
    { value: 'si-LK', label: 'Sinhala' },
];

const courseStatusOptions = [
    { value: 'published', label: 'Published' },
    { value: 'draft', label: 'Draft' },
];

const sections = [
    { key: 'AcademicProfile', label: 'Academic Profiles', icon: <FaChalkboardTeacher />, apiModel: 'academicProfiles' },
    { key: 'Mission', label: 'Missions', icon: <FaBullseye />, apiModel: 'mission' },
    { key: 'Card', label: 'Cards', icon: <FaCreditCard />, apiModel: 'card' },
    { key: 'NavigationItem', label: 'Navigation Items', icon: <FaCompass />, apiModel: 'navigationItem' },
    { key: 'DhammaLecture', label: 'Dhamma Lectures', icon: <FaBookOpen />, apiModel: 'dhammaLecture' },
    { key: 'Course', label: 'Courses', icon: <FaYoutube />, apiModel: 'course' },
    { key: 'FAQ', label: 'FAQs', icon: <FaQuestionCircle />, apiModel: 'FAQ' },
    { key: 'Meditation', label: 'Meditations', icon: <FaMedkit />, apiModel: 'meditation' },
    { key: 'NewsAndEvent', label: 'News & Events', icon: <FaNewspaper />, apiModel: 'newsAndEvent' },
    { key: 'OurFocus', label: 'Our Focus', icon: <FaEye />, apiModel: 'ourFocus' },
    { key: 'Testimonial', label: 'Testimonials', icon: <FaComments />, apiModel: 'testimonial' },
    { key: 'Carousel', label: 'Carousel', icon: <FaGift />, apiModel: 'carousel' },
    { key: 'User', label: 'Users', icon: <FaUser />, apiModel: 'user' },

];

const modelFields = {
    AcademicProfile: [
        { key: 'name', label: 'Name', type: 'text', required: true },
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'body', label: 'Body', type: 'richtext', required: true },
        { key: 'body2', label: 'Additional Body', type: 'text', required: false },
        { key: 'profileImage', label: 'Profile Image', type: 'file', required: true },
        { key: 'lang', label: 'Language', type: 'select', required: false, options: languageOptions },
    ],
    Mission: [
        { key: 'image', label: 'Image', type: 'file', required: true },
        { key: 'text', label: 'Description', type: 'text', required: true },
        { key: 'lang', label: 'Language', type: 'select', required: false, options: languageOptions },
    ],
    Card: [
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'image', label: 'Image', type: 'file', required: true },
        { key: 'description', label: 'Description', type: 'text', required: true },
        { key: 'link', label: 'Link', type: 'text', required: false },
        { key: 'color', label: 'color', type: 'text', required: false },
        { key: 'titleColor', label: 'Title Color', type: 'text', required: false },
        { key: 'arrowColor', label: 'Arrow Color', type: 'text', required: false },
        { key: 'lang', label: 'Language', type: 'select', required: false, options: languageOptions },
    ],
    NavigationItem: [
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'htmlId', label: 'URL Slug', type: 'text', required: true },
        { key: 'category', label: 'Category', type: 'text', required: true },
        { key: 'lang', label: 'Language', type: 'select', required: false, options: languageOptions },
    ],
    DhammaLecture: [
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'image', label: 'Image', type: 'file', required: true },
        { key: 'body', label: 'Description', type: 'richtext', required: false },
        { key: 'link', label: 'Link', type: 'text', required: false },
        { key: 'lang', label: 'Language', type: 'select', required: false, options: languageOptions },
    ],
    Course: [
        {
            key: 'title',
            label: 'Title',
            type: 'text',
            required: true,
            placeholder: 'Introduction to Abhidhamma',
            hint: 'Playlist title shown on the public courses page.',
        },
        {
            key: 'channel',
            label: 'Teacher / Channel',
            type: 'text',
            required: false,
            placeholder: 'IIT International Institute',
            hint: 'Displayed as the teacher or channel name.',
        },
        {
            key: 'description',
            label: 'Description',
            type: 'richtext',
            required: false,
            hint: 'Optional summary. Imported playlists have no description by default.',
            hideInTable: true,
        },
        {
            key: 'playlistId',
            label: 'YouTube Playlist ID',
            type: 'text',
            required: true,
            placeholder: 'PLxxxxxxxxxxxxxxxx',
            hint: 'The value after `list=` in the YouTube URL. Used to build the video player.',
            hideInTable: true,
        },
        {
            key: 'thumbnail',
            label: 'Thumbnail URL',
            type: 'text',
            required: false,
            placeholder: 'https://i.ytimg.com/vi/VIDEO_ID/hqdefault.jpg',
            hint: 'Full image URL. Leave blank to fall back to the YouTube thumbnail.',
            preview: 'image',
        },
        {
            key: 'category',
            label: 'Category',
            type: 'text',
            required: false,
            placeholder: 'Abhidhamma',
            hint: 'Optional label shown on the course card.',
        },
        {
            key: 'videoCount',
            label: 'Lessons',
            type: 'number',
            required: false,
            defaultValue: '',
            placeholder: '0',
            min: 0,
            hint: 'Number of videos in the playlist.',
            render: (value) => (value === null || value === undefined ? '—' : String(value)),
        },
        {
            key: 'sortOrder',
            label: 'Sort Order',
            type: 'number',
            required: false,
            defaultValue: 0,
            placeholder: '0',
            hint: 'Lower numbers appear first within the same language.',
            render: (value) => (value === null || value === undefined ? '—' : String(value)),
        },
        {
            key: 'lang',
            label: 'Language',
            type: 'select',
            required: true,
            defaultValue: 'en-US',
            options: courseLanguageOptions,
            hint: 'Controls which tab the course appears under.',
        },
        {
            key: 'status',
            label: 'Status',
            type: 'select',
            required: true,
            defaultValue: 'published',
            options: courseStatusOptions,
            hint: 'Draft courses are hidden from the public page.',
        },
    ],
    FAQ: [
        { key: 'question', label: 'Question', type: 'text', required: true },
        { key: 'answer', label: 'Answer', type: 'richtext', required: true },
        { key: 'lang', label: 'Language', type: 'select', required: false, options: languageOptions },
    ],
    Meditation: [
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'body', label: 'Description', type: 'richtext', required: true },
        { key: 'link', label: 'Link', type: 'text', required: true },
        { key: 'image', label: 'Image', type: 'file', required: true },
        { key: 'lang', label: 'Language', type: 'select', required: false, options: languageOptions },
    ],
    NewsAndEvent: [
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'type', label: 'Type', type: 'text', required: true },
        { key: 'date', label: 'Date', type: 'datetime', required: true },
        { key: 'description', label: 'Description', type: 'richtext', required: true },
        { key: 'image', label: 'Image', type: 'file', required: false },
        { key: 'lang', label: 'Language', type: 'select', required: false, options: languageOptions },
    ],
    OurFocus: [
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'body', label: 'Description', type: 'text', required: true },
        { key: 'image', label: 'Image', type: 'file', required: false },
        { key: 'link', label: 'Link', type: 'text', required: false },
        { key: 'lang', label: 'Language', type: 'select', required: false, options: languageOptions },
    ],
    Testimonial: [
        { key: 'quote', label: 'Quote', type: 'text', required: true },
        { key: 'author', label: 'Author', type: 'text', required: false },
        { key: 'image', label: 'Image', type: 'file', required: false },
        { key: 'description', label: 'Description', type: 'text', required: false },
        { key: 'video', label: 'Video Link', type: 'text', required: false },
        { key: 'lang', label: 'Language', type: 'select', required: false, options: languageOptions },
    ],

    Carousel: [
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'description', label: 'Description', type: 'richtext', required: true },
        { key: 'imageSrc', label: 'Image Source', type: 'file', required: true },
        { key: 'imageAlt', label: 'Image Alt Text', type: 'text', required: true },
        { key: 'imageWidth', label: 'Image Width', type: 'text', required: false },
        { key: 'imageHeight', label: 'Image Height', type: 'text', required: false },
        { key: 'lang', label: 'Language', type: 'select', required: false, options: languageOptions },
    ],

    User: [
        { key: 'username', label: 'Username', type: 'text', required: true },
        { key: 'password', label: 'Password', type: 'text', required: true },
        { key: 'role', label: 'Role', type: 'select', required: true, options: ['admin', 'content', 'mark', 'user',] },
        { key: 'createdAt', label: 'Created At', type: 'datetime', required: false },
        { key: 'updatedAt', label: 'Updated At', type: 'datetime', required: false },
    ],
};

export default function AdminDashboard({ userId, username, userRole }) {
    const router = useRouter();
    const [collapsed, setCollapsed] = useState(false);
    const [activeSection, setActiveSection] = useState('NewsAndEvent');
    const [items, setItems] = useState({});
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [searchQuery, setSearchQuery] = useState('');
    const [showImportModal, setShowImportModal] = useState(false);
    const [importLang, setImportLang] = useState('all');
    const [importing, setImporting] = useState(false);
    const [importResult, setImportResult] = useState(null);
    const [importError, setImportError] = useState('');


    const activeModel = sections.find((section) => section.key === activeSection)?.key;

    const fetchSectionItems = async (model) => {
        const res = await fetch(`/api/admin/${model}`);
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        return Array.isArray(data) ? data : [];
    };

    useEffect(() => {
        if (!activeModel) return undefined;

        let cancelled = false;
        setLoading(true);
        setSearchQuery('');

        fetchSectionItems(activeModel)
            .then((data) => {
                if (cancelled) return;
                setItems((prev) => ({
                    ...prev,
                    [activeSection]: data,
                }));
            })
            .catch((error) => {
                if (cancelled) return;
                console.error(`Fetch error for ${activeModel}:`, error);
                setItems((prev) => ({ ...prev, [activeSection]: [] }));
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [activeSection, activeModel]);

    const handleLogout = async () => {
        await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' });
        router.push('/admin/login');
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            alert('New password and confirmation do not match');
            return;
        }

        try {
            const res = await fetch('/api/admin/change-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include', // Ensure JWT cookie is sent
                body: JSON.stringify({
                    currentPassword: passwordData.currentPassword,
                    newPassword: passwordData.newPassword
                })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to change password');

            alert('Password changed successfully');
            setShowPasswordModal(false);
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error) {
            alert('Error changing password: ' + error.message);
        }
    };

    const handleEdit = (item) => {
        if (activeSection === 'User' && userRole !== 'admin') {
            alert('Only admins can edit users.');
            return;
        }
        setEditItem(item);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (activeSection === 'User' && userRole !== 'admin') {
            alert('Only admins can delete users.');
            return;
        }
        if (confirm('Are you sure you want to delete this item?')) {
            try {
                const res = await fetch(`/api/admin/${activeModel}?id=${id}`, {
                    method: 'DELETE',
                });
                if (!res.ok) throw new Error('Failed to delete');
                setItems((prev) => ({
                    ...prev,
                    [activeSection]: prev[activeSection].filter((item) => item.id !== id),
                }));
            } catch (error) {
                alert('Error deleting item: ' + error.message);
            }
        }
    };

    const handleCleanup = async () => {
        if (confirm('Are you sure you want to clean up unused media files?')) {
            try {
                const res = await fetch('/api/cleanup', { method: 'POST' });
                if (!res.ok) {
                    const errorData = await res.json();
                    throw new Error(errorData.error || 'Cleanup failed');
                }
                const { message } = await res.json();
                alert(message);
            } catch (error) {
                alert('Error cleaning up media: ' + error.message);
            }
        }
    };

    const handleImportCourses = async () => {
        setImporting(true);
        setImportError('');
        setImportResult(null);

        try {
            const res = await fetch('/api/admin/import-courses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ lang: importLang }),
            });
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Import failed');
            }

            setImportResult(data);

            const refreshed = await fetchSectionItems(activeModel);
            setItems((prev) => ({ ...prev, [activeSection]: refreshed }));
        } catch (error) {
            setImportError(error.message);
        } finally {
            setImporting(false);
        }
    };

    const handleFormSubmit = async (data) => {
        if (activeSection === 'User' && userRole !== 'admin') {
            alert('Only admins can modify users.');
            return;
        }
        try {
            const url = editItem
                ? `/api/admin/${activeModel}?id=${editItem.id}`
                : `/api/admin/${activeModel}`;
            const method = editItem ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            let responseData;
            const contentType = res.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                responseData = await res.json();
            } else {
                responseData = { error: await res.text() };
            }

            if (!res.ok) {
                throw new Error(responseData.error || `Failed to save (status: ${res.status})`);
            }

            const savedItem = responseData;
            setItems((prev) => ({
                ...prev,
                [activeSection]: editItem
                    ? prev[activeSection].map((item) => (item.id === editItem.id ? savedItem : item))
                    : [...prev[activeSection].filter((item) => item.id !== savedItem.id), savedItem],
            }));
            setShowForm(false);
        } catch (error) {
            console.error('Save error:', error);
            alert('Error saving item: ' + error.message);
        }
    };


    const sectionItems = Array.isArray(items[activeSection]) ? items[activeSection] : [];
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const filteredItems = normalizedQuery
        ? sectionItems.filter((item) =>
              Object.values(item).some((value) =>
                  value !== null && value !== undefined
                      ? String(value).toLowerCase().includes(normalizedQuery)
                      : false
              )
          )
        : sectionItems;

    return (
        <Container fluid className={styles.dashboardContainer}>
            {/* Sidebar */}
            <div className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
                <div className={styles.logoContainer}>
                    <h2 className={styles.logo}>
                        {collapsed ? 'AD' : 'Admin Panel'}
                    </h2>
                </div>
                <Nav className={styles.sideNav}>
                    {sections
                        .filter((section) => section.key !== 'User' || userRole === 'admin')
                        .map((section) => (
                            <Nav.Link
                                key={section.key}
                                className={`${styles.navItem} ${activeSection === section.key ? styles.active : ''}`}
                                onClick={() => setActiveSection(section.key)}
                            >
                                <span className={styles.navIcon}>{section.icon}</span>
                                {!collapsed && <span className={styles.navLabel}>{section.label}</span>}
                            </Nav.Link>
                        ))}
                </Nav>
            </div>

            {/* Main Content */}
            <div className={`${styles.mainContent} ${collapsed ? styles.expanded : ''}`}>
                {/* Header */}
                <Navbar className={styles.topHeader}>
                    <div className={styles.headerLeft}>
                        <Button
                            variant="outline-secondary"
                            onClick={() => setCollapsed(!collapsed)}
                            className={styles.collapseBtn}
                        >
                            <FaBars />
                        </Button>
                        <h1 className={styles.pageTitle}>
                            {sections.find(s => s.key === activeSection)?.label}
                        </h1>
                    </div>
                    <div className={styles.headerRight}>
                        <Dropdown>
                            <Dropdown.Toggle variant="outline-primary" id="user-dropdown" className={styles.userDropdown}>
                                <FaUser /> {username || 'Admin'}
                                <span className={styles.userRole}>({userRole})</span>
                            </Dropdown.Toggle>
                            <Dropdown.Menu align="end">
                                <Dropdown.Item onClick={() => setShowPasswordModal(true)}>
                                    <FaLock className="me-2" /> Change Password
                                </Dropdown.Item>
                                <Dropdown.Item onClick={() => handleCleanup()}>
                                    <FaBroom className="me-2" /> Cleanup Unused Media
                                </Dropdown.Item>

                                <Dropdown.Divider />
                                <Dropdown.Item className="text-danger" onClick={() => handleLogout()}>
                                    <FaSignOutAlt className="me-2" /> Logout
                                </Dropdown.Item>
                            </Dropdown.Menu>
                        </Dropdown>
                    </div>
                </Navbar>

                {/* Content Area */}
                <div className={styles.contentArea}>
                    <div className={styles.sectionToolbar}>
                        <div className={styles.toolbarLeft}>
                            <div className={styles.searchWrapper}>
                                <FaSearch className={styles.searchIcon} />
                                <Form.Control
                                    type="search"
                                    className={styles.searchInput}
                                    placeholder={`Search ${(sections.find((s) => s.key === activeSection)?.label || 'items').toLowerCase()}…`}
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    aria-label="Search items"
                                />
                            </div>
                            <span className={styles.itemCount}>
                                {normalizedQuery
                                    ? `${filteredItems.length} of ${sectionItems.length}`
                                    : sectionItems.length}{' '}
                                {sectionItems.length === 1 ? 'item' : 'items'}
                            </span>
                        </div>
                        <div className={styles.toolbarActions}>
                            {activeSection === 'Course' && (
                                <Button
                                    variant="danger"
                                    className={styles.importButton}
                                    onClick={() => {
                                        setImportResult(null);
                                        setImportError('');
                                        setShowImportModal(true);
                                    }}
                                    disabled={importing}
                                >
                                    <FaYoutube className="me-2" /> Import from YouTube
                                </Button>
                            )}
                            {(userRole === 'admin' || activeSection !== 'User') && (
                                <Button
                                    variant="primary"
                                    onClick={() => {
                                        setEditItem(null);
                                        setShowForm(true);
                                    }}
                                >
                                    <FaPlus className="me-2" /> Add New
                                </Button>
                            )}
                        </div>
                    </div>
                    <div className={styles.sectionContent}>
                        <AdminTable
                            items={filteredItems}
                            fields={modelFields[activeSection]}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            loading={loading}
                            onAdd={
                                !normalizedQuery &&
                                (userRole === 'admin' || activeSection !== 'User')
                                    ? () => {
                                          setEditItem(null);
                                          setShowForm(true);
                                      }
                                    : undefined
                            }
                            emptyTitle={normalizedQuery ? 'No matching items' : undefined}
                            emptyDescription={
                                normalizedQuery
                                    ? 'Try a different search term or clear the search.'
                                    : undefined
                            }
                        />
                        <AdminForm
                            show={showForm}
                            onHide={() => setShowForm(false)}
                            onSubmit={handleFormSubmit}
                            initialData={editItem}
                            fields={modelFields[activeSection]}
                        />
                    </div>
                </div>
            </div>

            {/* Password Change Modal */}
            <Modal show={showPasswordModal} onHide={() => setShowPasswordModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Change Password</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handlePasswordChange}>
                        <Form.Group className="mb-3">
                            <Form.Label>Current Password</Form.Label>
                            <Form.Control
                                type="password"
                                value={passwordData.currentPassword}
                                onChange={(e) => setPasswordData({
                                    ...passwordData,
                                    currentPassword: e.target.value
                                })}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>New Password</Form.Label>
                            <Form.Control
                                type="password"
                                value={passwordData.newPassword}
                                onChange={(e) => setPasswordData({
                                    ...passwordData,
                                    newPassword: e.target.value
                                })}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Confirm New Password</Form.Label>
                            <Form.Control
                                type="password"
                                value={passwordData.confirmPassword}
                                onChange={(e) => setPasswordData({
                                    ...passwordData,
                                    confirmPassword: e.target.value
                                })}
                                required
                            />
                        </Form.Group>
                        <Button variant="primary" type="submit">
                            Change Password
                        </Button>
                    </Form>
                </Modal.Body>
            </Modal>

            {/* YouTube Course Import Modal */}
            <Modal
                show={showImportModal}
                onHide={() => {
                    if (!importing) setShowImportModal(false);
                }}
                centered
            >
                <Modal.Header closeButton={!importing}>
                    <Modal.Title>
                        <FaYoutube className="me-2 text-danger" /> Import Courses
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p className={styles.importIntro}>
                        Fetch the latest public playlists from the IIT YouTube channels.
                        Existing courses are matched by playlist ID, so titles and lesson
                        counts are refreshed without creating duplicates. Manual edits to
                        language, status, category and sort order are preserved.
                    </p>
                    <Form.Group className="mb-3">
                        <Form.Label>Channel</Form.Label>
                        <Form.Select
                            value={importLang}
                            onChange={(e) => setImportLang(e.target.value)}
                            disabled={importing}
                        >
                            <option value="all">All channels (English + Sinhala)</option>
                            <option value="en-US">English channel</option>
                            <option value="si-LK">Sinhala channel</option>
                        </Form.Select>
                    </Form.Group>

                    {importing && (
                        <div className={styles.importLoading}>
                            <Spinner animation="border" size="sm" className="me-2" />
                            Fetching playlists… this can take up to a minute.
                        </div>
                    )}

                    {importError && <Alert variant="danger">{importError}</Alert>}

                    {importResult && (
                        <div className={styles.importSummary}>
                            <h6>Import complete</h6>
                            <ul>
                                {importResult.channels.map((channel) => (
                                    <li key={channel.key}>
                                        <strong>{channel.name}</strong>: {channel.found} found
                                        — {channel.added} added, {channel.updated} updated
                                        {channel.error && (
                                            <span className={styles.importChannelError}>
                                                {' '}({channel.error})
                                            </span>
                                        )}
                                    </li>
                                ))}
                            </ul>
                            <div className={styles.importTotals}>
                                <span>{importResult.totals.added} added</span>
                                <span>{importResult.totals.updated} updated</span>
                                <span>{importResult.totals.failed} failed</span>
                            </div>
                        </div>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={() => setShowImportModal(false)}
                        disabled={importing}
                    >
                        Close
                    </Button>
                    <Button
                        variant="danger"
                        onClick={handleImportCourses}
                        disabled={importing}
                    >
                        {importing ? (
                            <>
                                <Spinner
                                    as="span"
                                    size="sm"
                                    animation="border"
                                    role="status"
                                    aria-hidden="true"
                                    className="me-2"
                                />
                                Importing…
                            </>
                        ) : (
                            'Start Import'
                        )}
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
}

export const getServerSideProps = adminAuthMiddleware(async (context) => {
    const { userId, username, role } = context.req;
    return {
        props: {
            userId: userId || null,
            username: username || null,
            userRole: role || 'user',
        },
    };
});
