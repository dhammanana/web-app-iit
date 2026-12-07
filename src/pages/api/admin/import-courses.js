import { parseCookies } from 'nookies';
import jwt from 'jsonwebtoken';
import { knex } from '../../../models/db';
import { importCourses } from '../../../lib/courseImporter';

export default async function handler(req, res) {
    const cookies = parseCookies({ req });
    if (!cookies.token) {
        return res.status(401).json({ error: 'Not authenticated' });
    }

    try {
        jwt.verify(cookies.token, process.env.JWT_SECRET);
    } catch (error) {
        return res.status(401).json({ error: 'Invalid token' });
    }

    if (req.method !== 'POST') {
        res.setHeader('Allow', ['POST']);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }

    try {
        const lang = req.body?.lang;
        const langs = lang && lang !== 'all' ? [lang] : undefined;
        const summary = await importCourses(knex, { langs });
        return res.status(200).json(summary);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}
