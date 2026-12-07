import { getPlaylistVideos } from '../../../lib/youtubePlaylist';

const PLAYLIST_ID_PATTERN = /^[A-Za-z0-9_-]{10,64}$/;

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        res.setHeader('Allow', ['GET']);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }

    const { playlistId } = req.query;
    if (!playlistId || !PLAYLIST_ID_PATTERN.test(playlistId)) {
        return res.status(400).json({ error: 'Invalid playlist id' });
    }

    try {
        const videos = await getPlaylistVideos(playlistId);
        res.setHeader('Cache-Control', 'public, s-maxage=21600, stale-while-revalidate=86400');
        return res.status(200).json({ playlistId, videos });
    } catch (error) {
        console.error(`Failed to load playlist ${playlistId}:`, error.message);
        return res.status(502).json({ error: 'Could not load playlist videos' });
    }
}
