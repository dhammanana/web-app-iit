/**
 * Small helpers for talking to the public YouTube web endpoints. These are
 * shared by the channel importer and the playlist video loader.
 */
const https = require('https');
const { URL } = require('url');

const USER_AGENT =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';

function fetchText(url, redirects = 0) {
    return new Promise((resolve, reject) => {
        https
            .get(
                url,
                {
                    headers: {
                        'User-Agent': USER_AGENT,
                        'Accept-Language': 'en-US,en;q=0.9',
                    },
                },
                (res) => {
                    if (
                        res.statusCode >= 300 &&
                        res.statusCode < 400 &&
                        res.headers.location &&
                        redirects < 5
                    ) {
                        res.resume();
                        resolve(fetchText(new URL(res.headers.location, url).toString(), redirects + 1));
                        return;
                    }
                    if (res.statusCode !== 200) {
                        res.resume();
                        reject(new Error(`Request failed with status ${res.statusCode}: ${url}`));
                        return;
                    }
                    let data = '';
                    res.setEncoding('utf8');
                    res.on('data', (chunk) => {
                        data += chunk;
                    });
                    res.on('end', () => resolve(data));
                }
            )
            .on('error', reject);
    });
}

function postJson(url, body) {
    return new Promise((resolve, reject) => {
        const payload = JSON.stringify(body);
        const request = https.request(
            url,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(payload),
                    'User-Agent': USER_AGENT,
                },
            },
            (res) => {
                let raw = '';
                res.setEncoding('utf8');
                res.on('data', (chunk) => {
                    raw += chunk;
                });
                res.on('end', () => {
                    try {
                        resolve(JSON.parse(raw));
                    } catch (error) {
                        reject(new Error('Could not parse YouTube continuation response'));
                    }
                });
            }
        );
        request.on('error', reject);
        request.write(payload);
        request.end();
    });
}

function extractInitialData(html) {
    const match = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
    if (!match) throw new Error('Could not find ytInitialData on the YouTube page');
    return JSON.parse(match[1]);
}

function collectContinuationTokens(node, found = []) {
    if (!node || typeof node !== 'object') return found;

    if (node.continuationCommand?.token) {
        found.push(node.continuationCommand.token);
    }

    for (const key of Object.keys(node)) {
        collectContinuationTokens(node[key], found);
    }
    return found;
}

module.exports = {
    USER_AGENT,
    fetchText,
    postJson,
    extractInitialData,
    collectContinuationTokens,
};
