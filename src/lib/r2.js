import {
    S3Client,
    PutObjectCommand,
    ListObjectsV2Command,
    DeleteObjectCommand,
} from '@aws-sdk/client-s3';

export const r2Bucket = process.env.R2_BUCKET_NAME;

export const r2PublicUrl = (process.env.R2_PUBLIC_URL || '').replace(/\/+$/, '');

const r2Endpoint =
    process.env.R2_ENDPOINT ||
    (process.env.R2_ACCOUNT_ID
        ? `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`
        : undefined);

export const r2Client = new S3Client({
    region: process.env.R2_REGION || 'auto',
    endpoint: r2Endpoint,
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    },
});

export function publicUrlForKey(key) {
    const normalizedKey = String(key || '').replace(/^\/+/, '');
    return `${r2PublicUrl}/${normalizedKey}`;
}

export function keyFromPublicUrl(url) {
    if (!url || !r2PublicUrl) return null;
    const prefix = `${r2PublicUrl}/`;
    if (url.startsWith(prefix)) {
        return decodeURIComponent(url.slice(prefix.length));
    }
    return null;
}

export function buildUploadKey(originalName) {
    const extension = String(originalName || '')
        .split('.')
        .pop()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
    const baseName = String(originalName || 'file')
        .replace(/\.[^./\\]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60) || 'file';
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    return `uploads/${uniqueSuffix}-${baseName}${extension ? `.${extension}` : ''}`;
}

export async function uploadToR2({ key, body, contentType }) {
    await r2Client.send(
        new PutObjectCommand({
            Bucket: r2Bucket,
            Key: key,
            Body: body,
            ContentType: contentType,
            CacheControl: 'public, max-age=31536000, immutable',
        })
    );

    return publicUrlForKey(key);
}

export async function listR2Objects(prefix = '') {
    const keys = [];
    let continuationToken;

    do {
        const response = await r2Client.send(
            new ListObjectsV2Command({
                Bucket: r2Bucket,
                Prefix: prefix,
                ContinuationToken: continuationToken,
            })
        );

        (response.Contents || []).forEach((item) => {
            if (item.Key) keys.push(item.Key);
        });

        continuationToken = response.IsTruncated
            ? response.NextContinuationToken
            : undefined;
    } while (continuationToken);

    return keys;
}

export async function deleteFromR2(key) {
    await r2Client.send(
        new DeleteObjectCommand({
            Bucket: r2Bucket,
            Key: key,
        })
    );
}
