import { parseCookies } from 'nookies';
import {
    createItem,
    getItems,
    getItemById,
    updateItem,
    deleteItem,
} from '../../../models/db';
import { cleanupUnusedImages } from '../../../lib/cleanup';

export default async function handler(req, res) {
    const cookies = parseCookies({ req });
    const token = cookies.token;

    if (!token) {
        return res.status(401).json({ error: 'Not authenticated' });
    }

    const { model } = req.query;
    const validModels = [
        'AcademicProfile',
        'Mission',
        'Card',
        'NavigationItem',
        'DhammaLecture',
        'Course',
        'FAQ',
        'Meditation',
        'NewsAndEvent',
        'OurFocus',
        'Testimonial',
        'Carousel',
        'User',
    ];

    if (!validModels.includes(model)) {
        return res.status(400).json({ error: 'Invalid model' });
    }

    const { method } = req;

    try {
        switch (method) {
            case 'GET':
                if (req.query.id) {
                    const item = await getItemById(model, req.query.id);
                    return res.status(200).json(item);
                }
                const items = await getItems(model);
                return res.status(200).json(items);

            case 'POST':
                console.log(req.body);
                const createdItem = await createItem(model, req.body);
                return res.status(201).json(createdItem);

            case 'PUT':
                if (!req.query.id) {
                    return res.status(400).json({ error: 'ID required for update' });
                }
                const oldItem = await getItemById(model, req.query.id);
                const updatedItem = await updateItem(model, req.query.id, req.body);
                if (oldItem.image && oldItem.image !== updatedItem.image) {
                    await cleanupUnusedImages();
                }
                return res.status(200).json(updatedItem);

            case 'DELETE':
                if (!req.query.id) {
                    return res.status(400).json({ error: 'ID required for delete' });
                }
                const deletedItem = await deleteItem(model, req.query.id);
                await cleanupUnusedImages();
                return res.status(204).json({ message: 'Deleted successfully' });

            default:
                return res.status(405).json({ error: `Method ${method} Not Allowed` });
        }
    } catch (error) {
        if (error.message.includes('not found')) {
            return res.status(404).json({ error: error.message });
        }
        return res.status(500).json({ error: `Failed to process ${model} request: ${error.message}` });
    }
}