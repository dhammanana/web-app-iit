/**
 * Loads the videos of a public YouTube playlist. Results are cached in memory
 * for a few hours so opening the same course repeatedly does not refetch
 * YouTube each time.
 */
const {
    fetchText,
    postJson,
    extractInitialData,
    collectContinuationTokens,
} = require('./youtube');

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const CACHE_MAX_ENTRIES = 200;
const cache = new Map();

const DURATION_PATTERN = /^\d+(:\d+){1,2}$/;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function withRetry(operation, attempts = 3) {
    let lastError;
    for (let attempt = 0; attempt < attempts; attempt += 1) {
        try {
            return await operation();
        } catch (error) {
            lastError = error;
            if (attempt < attempts - 1) await delay(400 * (attempt + 1));
        }
    }
    throw lastError;
}

function pickThumbnail(sources = []) {
    if (!sources.length) return '';
    const sorted = [...sources].sort((a, b) => (b.width || 0) - (a.width || 0));
    return sorted[0]?.url || '';
}

function extractDuration(lockup) {
    const overlays = lockup.contentImage?.thumbnailViewModel?.overlays || [];
    for (const overlay of overlays) {
        const badges = overlay.thumbnailBottomOverlayViewModel?.badges || [];
        for (const badge of badges) {
            const text = badge.thumbnailBadgeViewModel?.text;
            if (text && DURATION_PATTERN.test(text.trim())) return text.trim();
        }
    }
    return '';
}

function collectVideos(node, found = []) {
    if (!node || typeof node !== 'object') return found;

    if (node.playlistVideoRenderer) {
        const renderer = node.playlistVideoRenderer;
        const title =
            renderer.title?.runs?.map((run) => run.text).join('') ||
            renderer.title?.simpleText ||
            '';
        if (renderer.videoId && title && renderer.isPlayable !== false) {
            found.push({
                videoId: renderer.videoId,
                title: title.replace(/\s+/g, ' ').trim(),
                thumbnail: pickThumbnail(renderer.thumbnail?.thumbnails) ||
                    `https://i.ytimg.com/vi/${renderer.videoId}/mqdefault.jpg`,
                duration: renderer.lengthText?.simpleText || '',
            });
        }
    }

    if (node.lockupViewModel) {
        const lockup = node.lockupViewModel;
        if (lockup.contentType === 'LOCKUP_CONTENT_TYPE_VIDEO' && lockup.contentId) {
            const title = lockup.metadata?.lockupMetadataViewModel?.title?.content || '';
            if (title) {
                found.push({
                    videoId: lockup.contentId,
                    title: title.replace(/\s+/g, ' ').trim(),
                    thumbnail: pickThumbnail(
                        lockup.contentImage?.thumbnailViewModel?.image?.sources
                    ) || `https://i.ytimg.com/vi/${lockup.contentId}/mqdefault.jpg`,
                    duration: extractDuration(lockup),
                });
            }
        }
    }

    for (const key of Object.keys(node)) {
        collectVideos(node[key], found);
    }
    return found;
}

function dedupeVideos(videos) {
    const seen = new Set();
    return videos.filter((video) => {
        if (!video.videoId || seen.has(video.videoId)) return false;
        seen.add(video.videoId);
        return true;
    });
}

async function fetchPlaylistVideos(playlistId) {
    const url = `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}&hl=en`;
    const html = await withRetry(() => fetchText(url));
    const initialData = extractInitialData(html);
    const versionMatch = html.match(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/);
    const clientVersion = versionMatch?.[1] || '2.20240101.00.00';

    const videos = collectVideos(initialData);
    const visitedTokens = new Set();
    const queue = collectContinuationTokens(initialData);
    let requests = 0;

    while (queue.length && requests < 50) {
        requests += 1;
        const token = queue.shift();
        if (visitedTokens.has(token)) continue;
        visitedTokens.add(token);

        const page = await withRetry(() =>
            postJson('https://www.youtube.com/youtubei/v1/browse?prettyPrint=false', {
                context: {
                    client: {
                        clientName: 'WEB',
                        clientVersion,
                        hl: 'en',
                        gl: 'US',
                    },
                },
                continuation: token,
            })
        );

        collectVideos(page).forEach((video) => videos.push(video));
        collectContinuationTokens(page).forEach((nextToken) => {
            if (!visitedTokens.has(nextToken)) queue.push(nextToken);
        });
    }

    return dedupeVideos(videos).map((video, index) => ({
        ...video,
        position: index + 1,
    }));
}

async function getPlaylistVideos(playlistId) {
    const cached = cache.get(playlistId);
    if (cached && cached.expiresAt > Date.now()) {
        return cached.videos;
    }

    const videos = await fetchPlaylistVideos(playlistId);
    cache.set(playlistId, {
        videos,
        expiresAt: Date.now() + CACHE_TTL_MS,
    });

    if (cache.size > CACHE_MAX_ENTRIES) {
        const oldestKey = cache.keys().next().value;
        cache.delete(oldestKey);
    }

    return videos;
}

module.exports = {
    getPlaylistVideos,
    fetchPlaylistVideos,
};
