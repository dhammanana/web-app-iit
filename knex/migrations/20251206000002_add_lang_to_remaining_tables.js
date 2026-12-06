/**
 * Adds the same nullable `lang` column to the remaining application tables.
 * NULL or an empty string means the row applies to every language.
 *
 * Knex's own bookkeeping tables (knex_migrations, knex_migrations_lock) are
 * intentionally left alone.
 *
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
    for (const table of ['Donation', 'User']) {
        if (!(await knex.schema.hasTable(table))) continue;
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
    for (const table of ['Donation', 'User']) {
        if (!(await knex.schema.hasTable(table))) continue;
        await knex.schema.alterTable(table, (t) => {
            t.dropIndex('lang');
            t.dropColumn('lang');
        });
    }
};
