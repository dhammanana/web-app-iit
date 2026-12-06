/**
 * Adds a `lang` column to every content table.
 * NULL or an empty string means the row is shown for all languages.
 * A value such as 'en-US' limits the row to that locale.
 *
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
    const tables = [
        'Mission',
        'Card',
        'NavigationItem',
        'DhammaLecture',
        'FAQ',
        'Meditation',
        'NewsAndEvent',
        'OurFocus',
        'Testimonial',
        'AcademicProfile',
        'Carousel',
    ];

    for (const table of tables) {
        await knex.schema.alterTable(table, (t) => {
            t.string('lang').nullable().defaultTo(null);
            t.index('lang');
        });
    }
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
    const tables = [
        'Mission',
        'Card',
        'NavigationItem',
        'DhammaLecture',
        'FAQ',
        'Meditation',
        'NewsAndEvent',
        'OurFocus',
        'Testimonial',
        'AcademicProfile',
        'Carousel',
    ];

    for (const table of tables) {
        await knex.schema.alterTable(table, (t) => {
            t.dropIndex('lang');
            t.dropColumn('lang');
        });
    }
};
