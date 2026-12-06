import { knex } from '../models/db';
import { deleteFromR2, listR2Objects, publicUrlForKey } from './r2';

// Every model/column that can contain media URLs. Rich-text fields are included
// so images and attachments embedded inside a post are not treated as unused.
const MEDIA_SOURCES = [
    { model: 'Mission', fields: ['image', 'text'] },
    { model: 'Card', fields: ['image', 'description'] },
    { model: 'DhammaLecture', fields: ['image', 'body'] },
    { model: 'Meditation', fields: ['image', 'body'] },
    { model: 'NewsAndEvent', fields: ['image', 'description'] },
    { model: 'OurFocus', fields: ['image', 'body'] },
    { model: 'Testimonial', fields: ['image', 'description'] },
    { model: 'FAQ', fields: ['answer'] },
    { model: 'AcademicProfile', fields: ['profileImage', 'body', 'body2'] },
    { model: 'Carousel', fields: ['imageSrc', 'description'] },
];

function extractUrls(value) {
    if (!value) return [];
    const matches = String(value).match(/https?:\/\/[^\s"'<>)]+/g) || [];
    return matches.map((url) => url.replace(/[.,;:]+$/, ''));
}

export async function getAllUsedMediaUrls() {
    const usedUrls = new Set();

    for (const { model, fields } of MEDIA_SOURCES) {
        const rows = await knex(model).select(fields);
        rows.forEach((row) => {
            fields.forEach((field) => {
                extractUrls(row[field]).forEach((url) => usedUrls.add(url));
            });
        });
    }

    return usedUrls;
}

export async function cleanupUnusedImages(prefix = 'uploads/') {
    try {
        const usedUrls = await getAllUsedMediaUrls();
        const keys = await listR2Objects(prefix);

        const unusedKeys = keys.filter((key) => !usedUrls.has(publicUrlForKey(key)));

        for (const key of unusedKeys) {
            await deleteFromR2(key);
            console.log(`Deleted unused media from R2: ${key}`);
        }

        return unusedKeys.length;
    } catch (error) {
        console.error('Error cleaning up R2 media:', error);
        return 0;
    }
}
