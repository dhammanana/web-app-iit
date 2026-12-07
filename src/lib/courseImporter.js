/* eslint-disable no-console */
/**
 * Shared YouTube playlist importer used by the admin dashboard and the CLI
 * script. The caller supplies a Knex instance so this module stays free of
 * database configuration.
 */
const {
    fetchText,
    postJson,
    extractInitialData,
    collectContinuationTokens,
} = require('./youtube');

const CHANNELS = [
    {
        key: 'en',
        handle: '@iit-internationalinstitute',
        lang: 'en-US',
        name: 'IIT International Institute',
    },
    {
        key: 'si',
        handle: '@InstituteOfTheravada.',
        lang: 'si-LK',
        name: 'Institute of Theravada',
    },
];

function collectPlaylists(node, found = []) {
    if (!node || typeof node !== 'object') return found;

    if (node.lockupViewModel) {
        const lockup = node.lockupViewModel;
        const imageSources =
            lockup.contentImage?.collectionThumbnailViewModel?.primaryThumbnail?.thumbnailViewModel
                ?.image?.sources || [];
        const thumbnail = [...imageSources].sort((a, b) => (b.width || 0) - (a.width || 0))[0]?.url || '';
        const title = lockup.metadata?.lockupMetadataViewModel?.title?.content?.trim() || '';
        const badgeText = (
            lockup.contentImage?.collectionThumbnailViewModel?.primaryThumbnail?.thumbnailViewModel
                ?.overlays?.[0]?.thumbnailOverlayBadgeViewModel?.thumbnailBadges || []
        )
            .map((badge) => badge.thumbnailBadgeViewModel?.text)
            .filter(Boolean)
            .join(' ');
        const videoCountMatch = badgeText.replace(/,/g, '').match(/(\d+)/);

        if (lockup.contentId && title) {
            found.push({
                playlistId: lockup.contentId,
                title: title.replace(/\s+/g, ' ').trim(),
                thumbnail,
                videoCount: videoCountMatch ? parseInt(videoCountMatch[1], 10) : null,
            });
        }
    }

    for (const key of Object.keys(node)) {
        collectPlaylists(node[key], found);
    }
    return found;
}

async function getChannelPlaylists(channel) {
    const url = `https://www.youtube.com/${channel.handle}/playlists`;
    const html = await fetchText(url);
    const initialData = extractInitialData(html);
    const versionMatch = html.match(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/);
    const clientVersion = versionMatch?.[1] || '2.20240101.00.00';

    const playlists = collectPlaylists(initialData);
    const visitedTokens = new Set();
    const queue = collectContinuationTokens(initialData);
    let requests = 0;

    // Channel pages only render the first few rows. Follow the continuation
    // tokens so that every playlist on the channel is imported.
    while (queue.length && requests < 50) {
        requests += 1;
        const token = queue.shift();
        if (visitedTokens.has(token)) continue;
        visitedTokens.add(token);

        const page = await postJson('https://www.youtube.com/youtubei/v1/browse?prettyPrint=false', {
            context: {
                client: {
                    clientName: 'WEB',
                    clientVersion,
                    hl: 'en',
                    gl: 'US',
                },
            },
            continuation: token,
        });

        collectPlaylists(page).forEach((playlist) => playlists.push(playlist));
        collectContinuationTokens(page).forEach((nextToken) => {
            if (!visitedTokens.has(nextToken)) queue.push(nextToken);
        });
    }

    const seen = new Set();
    const unique = [];
    playlists.forEach((playlist) => {
        if (seen.has(playlist.playlistId)) return;
        seen.add(playlist.playlistId);
        unique.push(playlist);
    });

    return unique.map((playlist, index) => ({
        ...playlist,
        channel: channel.name,
        lang: channel.lang,
        status: 'published',
        sortOrder: index + 1,
    }));
}

async function importCourses(knex, options = {}) {
    const hasCourseTable = await knex.schema.hasTable('Course');
    if (!hasCourseTable) {
        throw new Error('The Course table does not exist yet. Run the database migrations first.');
    }

    const requestedLangs =
        Array.isArray(options.langs) && options.langs.length
            ? options.langs
            : CHANNELS.map((channel) => channel.lang);

    const channels = CHANNELS.filter((channel) => requestedLangs.includes(channel.lang));
    const summary = {
        importedAt: new Date().toISOString(),
        channels: [],
        totals: { found: 0, added: 0, updated: 0, failed: 0 },
    };

    for (const channel of channels) {
        try {
            const rows = await getChannelPlaylists(channel);
            const existingIds = rows.length
                ? await knex('Course')
                      .whereIn(
                          'playlistId',
                          rows.map((row) => row.playlistId)
                      )
                      .pluck('playlistId')
                : [];
            const existing = new Set(existingIds);
            const added = rows.filter((row) => !existing.has(row.playlistId)).length;
            const updated = rows.length - added;

            if (rows.length) {
                await knex('Course')
                    .insert(rows)
                    .onConflict('playlistId')
                    .merge(['title', 'thumbnail', 'videoCount', 'channel']);
            }

            summary.channels.push({
                key: channel.key,
                name: channel.name,
                lang: channel.lang,
                found: rows.length,
                added,
                updated,
                error: null,
            });
            summary.totals.found += rows.length;
            summary.totals.added += added;
            summary.totals.updated += updated;
        } catch (error) {
            summary.channels.push({
                key: channel.key,
                name: channel.name,
                lang: channel.lang,
                found: 0,
                added: 0,
                updated: 0,
                error: error.message,
            });
            summary.totals.failed += 1;
        }
    }

    return summary;
}

module.exports = {
    CHANNELS,
    getChannelPlaylists,
    importCourses,
};
