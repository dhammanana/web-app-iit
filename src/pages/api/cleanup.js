import { parseCookies } from 'nookies';
import { cleanupUnusedImages } from '../../lib/cleanup';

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
        const deletedCount = await cleanupUnusedImages();
        return res.status(200).json({ message: `Cleaned up ${deletedCount} unused media files` });
    } catch (error) {
        return res.status(500).json({ error: 'Failed to clean up media: ' + error.message });
    }
}
