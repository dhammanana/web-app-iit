// db.js
const knexConfig = require('../../knex/knexfile');
const knex = require('knex')(knexConfig.development);

// Rows with no lang (NULL or '') are shared across every language.
function applyLangFilter(query, lang) {
    if (!lang) return query;
    return query.where((builder) => {
        builder.whereNull('lang').orWhere('lang', '').orWhere('lang', lang);
    });
}

async function getMissions(lang) {
    try {
        return await applyLangFilter(knex('Mission').select(), lang);
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error fetching missions', error);
        throw error;
    }
}

async function getCards(lang) {
    try {
        return await applyLangFilter(knex('Card').select(), lang);
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error fetching cards', error);
        throw error;
    }
}

async function getCardById(id) {
    try {
        const card = await knex('Card')
            .where({ id: parseInt(id) })
            .first();
        if (!card) {
            throw new Error('Card not found');
        }
        return card;
    } catch (error) {
        const { logError } = await import('./logger'); // Adjust path if logger is elsewhere
        await logError('Error fetching card by ID', error);
        throw error;
    }
}

async function updateCard(id, data) {
    try {
        await knex('Card')
            .where({ id: parseInt(id) })
            .update(data);
        return await getCardById(id); // Return the updated card
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error updating card', error);
        throw error;
    }
}
async function createCard(data) {
    try {
        const [id] = await knex('Card').insert(data);
        return { id, ...data }; // Return the new card with its generated ID
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error creating card', error);
        throw error;
    }
}

async function deleteCard(id) {
    try {
        const deletedCount = await knex('Card')
            .where({ id: parseInt(id) })
            .del();
        if (deletedCount === 0) {
            throw new Error('Card not found');
        }
        return { message: 'Card deleted' };
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error deleting card', error);
        throw error;
    }
}

async function getAboutUsList(lang) {
    try {
        const items = await applyLangFilter(
            knex('NavigationItem').select('title', 'htmlId').where({ category: 'aboutUs' }),
            lang
        );
        return items.map(item => ({ title: item.title, id: item.htmlId }));
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error fetching aboutUs list', error);
        throw error;
    }
}

async function getInstituteList(lang) {
    try {
        const items = await applyLangFilter(
            knex('NavigationItem').select('title', 'htmlId').where({ category: 'institute' }),
            lang
        );
        return items.map(item => ({ title: item.title, id: item.htmlId }));
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error fetching institute list', error);
        throw error;
    }
}

async function getEduList(lang) {
    try {
        const items = await applyLangFilter(
            knex('NavigationItem').select('title', 'htmlId').where({ category: 'edu' }),
            lang
        );
        return items.map(item => ({ title: item.title, id: item.htmlId }));
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error fetching edu list', error);
        throw error;
    }
}

async function getDhammaLectures(lang) {
    try {
        return await applyLangFilter(knex('DhammaLecture').select(), lang);
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error fetching dhamma lectures', error);
        throw error;
    }
}

async function getCourses(lang) {
    try {
        if (!(await knex.schema.hasTable('Course'))) return [];
        let query = knex('Course')
            .select(
                'id',
                'title',
                'description',
                'playlistId',
                'thumbnail',
                'channel',
                'category',
                'videoCount',
                'sortOrder',
                'lang',
                'status'
            )
            .where({ status: 'published' });
        if (lang) query = query.where({ lang });
        return await query.orderBy([
            { column: 'lang', order: 'asc' },
            { column: 'sortOrder', order: 'asc' },
            { column: 'id', order: 'asc' },
        ]);
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error fetching courses', error);
        throw error;
    }
}

async function getFAQs(lang) {
    try {
        return await applyLangFilter(knex('FAQ').select(), lang);
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error fetching FAQs', error);
        throw error;
    }
}

async function getMeditations(lang) {
    try {
        return await applyLangFilter(knex('Meditation').select(), lang);
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error fetching meditations', error);
        throw error;
    }
}

async function getOurFocus(lang) {
    try {
        return await applyLangFilter(knex('OurFocus').select(), lang);
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error fetching our focus', error);
        throw error;
    }
}

async function getTestimonials(lang) {
    try {
        return await applyLangFilter(knex('Testimonial').select(), lang);
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error fetching testimonials', error);
        throw error;
    }
}

async function getAcademicProfiles(lang) {
    try {
        return await applyLangFilter(knex('AcademicProfile').select(), lang);
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error fetching academic profiles', error);
        throw error;
    }
}


async function getUserByUsername(username) {
    try {
        return await knex('User')
            .where({ username })
            .first();
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error fetching user', error);
        throw error;
    }
}

async function getUserById(id) {
    try {
        const user = await knex('User')
            .where({ id: parseInt(id) })
            .first();
        if (!user) {
            throw new Error('User not found');
        }
        return user;
    } catch (error) {
        const { logError } = await import('./logger'); // Adjust path if needed
        await logError('Error fetching user by ID', error);
        throw error;
    }
}

async function updateUser(id, data) {
    try {
        const updatedCount = await knex('User')
            .where({ id: parseInt(id) })
            .update(data);
        if (updatedCount === 0) {
            throw new Error('User not found');
        }
        return await getUserById(id); // Return the updated user
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error updating user', error);
        throw error;
    }
}
function toValidDate(value) {
    if (!value) return new Date();
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? new Date() : date;
}

function normalizeCourseData(data) {
    const normalized = { ...data };
    ['videoCount', 'sortOrder'].forEach((key) => {
        if (!(key in normalized)) return;
        if (normalized[key] === '' || normalized[key] === null || normalized[key] === undefined) {
            normalized[key] = key === 'sortOrder' ? 0 : null;
        } else {
            const parsed = parseInt(normalized[key], 10);
            normalized[key] = Number.isNaN(parsed) ? (key === 'sortOrder' ? 0 : null) : parsed;
        }
    });
    return normalized;
}

// CRUD Operations
async function createItem(model, data) {
    try {
        if (model === 'NewsAndEvent') {
            data.date = toValidDate(data.date);
        }
        if (model === 'Course') {
            data = normalizeCourseData(data);
        }
        const [id] = await knex(model).insert(data);
        return { id, ...data };
    } catch (error) {
        const { logError } = await import('./logger');
        await logError(`Error creating ${model}`, error);
        throw error;
    }
}

async function getItems(model, options = {}) {
    try {
        let query = knex(model);
        if (options.where) query = query.where(options.where);
        query = applyLangFilter(query, options.lang);
        if (options.orderBy) query = query.orderBy(options.orderBy);
        if (options.take) query = query.limit(options.take);
        return await query;
    } catch (error) {
        const { logError } = await import('./logger');
        await logError(`Error fetching ${model}`, error);
        throw error;
    }
}

async function updateItem(model, id, data) {
    try {
        if (model === 'NewsAndEvent' && data.date) {
            const date = new Date(data.date);
            if (Number.isNaN(date.getTime())) {
                delete data.date;
            } else {
                data.date = date;
            }
        }
        if (model === 'Course') {
            data = normalizeCourseData(data);
        }
        await knex(model)
            .where({ id: parseInt(id) })
            .update(data);
        return await getItemById(model, id);
    } catch (error) {
        const { logError } = await import('./logger');
        await logError(`Error updating ${model}`, error);
        throw error;
    }
}

async function getItemById(model, id, lang) {
    try {
        let query = knex(model).where({ id: parseInt(id) });
        query = applyLangFilter(query, lang);
        const item = await query.first();
        if (!item) throw new Error(`${model} not found`);
        return item;
    } catch (error) {
        const { logError } = await import('./logger');
        await logError(`Error fetching ${model} by ID`, error);
        throw error;
    }
}

async function deleteItem(model, id) {
    try {
        await knex(model)
            .where({ id: parseInt(id) })
            .del();
        return { id: parseInt(id) };
    } catch (error) {
        const { logError } = await import('./logger');
        await logError(`Error deleting ${model}`, error);
        throw error;
    }
}

async function getNewsAndEvents({ id, type, limit, lang } = {}) {
    try {
        if (id) {
            return await getItemById('NewsAndEvent', id, lang);
        }
        let query = knex('NewsAndEvent');
        if (type) query = query.where({ type });
        query = applyLangFilter(query, lang);
        query = query.orderBy('date', 'desc');
        if (limit) query = query.limit(parseInt(limit));
        return await query;
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error fetching news and events', error);
        throw error;
    }
}

async function getAllImages() {
    try {
        const modelsWithImages = [
            'Mission', 'Card', 'DhammaLecture', 'Meditation',
            'NewsAndEvent', 'OurFocus', 'Testimonial'
        ];

        const imagePromises = modelsWithImages.map((model) =>
            knex(model)
                .select('image')
                .whereNot('image', '') // Knex syntax for "not empty"
        );

        const imageResults = await Promise.all(imagePromises);
        return imageResults
            .flat()
            .map((item) => item.image)
            .filter(Boolean);
    } catch (error) {
        const { logError } = await import('./logger'); // Adjust path if needed
        await logError('Error fetching all images', error);
        throw error;
    }
}

async function getCarousel(lang) {
    try {
        return await applyLangFilter(knex('Carousel').select(), lang);
    } catch (error) {
        const { logError } = await import('./logger');
        await logError('Error fetching carousel data', error);
        throw error;
    }
}

module.exports = {
    knex, // Export knex instance if needed elsewhere
    getMissions,
    getCards,
    getCardById,
    updateCard,
    createCard,
    deleteCard,
    getAboutUsList,
    getInstituteList,
    getEduList,
    getDhammaLectures,
    getCourses,
    getFAQs,
    getMeditations,
    getOurFocus,
    getTestimonials,
    getAcademicProfiles,
    getUserByUsername,
    getUserById,
    updateUser,
    createItem,
    getItems,
    updateItem,
    getItemById,
    deleteItem,
    getNewsAndEvents,
    getAllImages,
    getCarousel,
};