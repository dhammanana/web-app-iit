import { parseCookies } from 'nookies';
import multer from 'multer';
import { buildUploadKey, uploadToR2 } from '../../lib/r2';

const IMAGE_EXTENSIONS = ['jpeg', 'jpg', 'png', 'gif', 'webp', 'bmp'];
const FILE_EXTENSIONS = [
    'pdf',
    'doc',
    'docx',
    'xls',
    'xlsx',
    'ppt',
    'pptx',
    'txt',
    'csv',
    'zip',
    'rar',
    '7z',
    'mp3',
    'wav',
    'ogg',
    'mp4',
    'webm',
];
const ALLOWED_EXTENSIONS = [...IMAGE_EXTENSIONS, ...FILE_EXTENSIONS];

function getExtension(originalname) {
    return String(originalname || '').toLowerCase().split('.').pop();
}

// Configure multer to use memory storage
const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter: (req, file, cb) => {
        const extension = getExtension(file.originalname);
        if (ALLOWED_EXTENSIONS.includes(extension)) {
            return cb(null, true);
        }
        cb(new Error(`Unsupported file type: .${extension || 'unknown'}`));
    },
    limits: { fileSize: 25 * 1024 * 1024 }, // 25MB limit
});

export const config = {
    api: {
        bodyParser: false,
    },
};

export default async function handler(req, res) {
    const cookies = parseCookies({ req });
    const token = cookies.token;

    if (!token) {
        return res.status(401).json({ error: 'Not authenticated' });
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
    }

    try {
        const file = await new Promise((resolve, reject) => {
            upload.single('image')(req, res, (err) => {
                if (err) return reject(err);
                resolve(req.file);
            });
        });

        if (!file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const key = buildUploadKey(file.originalname);
        const fileUrl = await uploadToR2({
            key,
            body: file.buffer,
            contentType: file.mimetype || 'application/octet-stream',
        });

        const isImage =
            file.mimetype.startsWith('image/') ||
            IMAGE_EXTENSIONS.includes(getExtension(file.originalname));

        return res.status(200).json({
            filePath: fileUrl,
            fileName: file.originalname,
            contentType: file.mimetype,
            isImage,
        });
    } catch (error) {
        console.error('Upload error:', error);
        return res.status(500).json({ error: error.message || 'Failed to upload file' });
    }
}
