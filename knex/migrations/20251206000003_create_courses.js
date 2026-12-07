/**
 * Stores the open Dhamma courses shown on /education/courses.
 * Each row is a YouTube playlist that the institute has opened as a course.
 *
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
    await knex.schema.createTable('Course', (table) => {
        table.increments('id').primary();
        table.string('title', 255).notNullable();
        table.text('description').nullable();
        table.string('playlistId', 64).notNullable().unique();
        table.string('thumbnail', 512).nullable();
        table.string('channel', 191).nullable();
        table.string('category', 191).nullable();
        table.integer('videoCount').nullable();
        table.integer('sortOrder').notNullable().defaultTo(0);
        table.string('lang', 10).notNullable().defaultTo('en-US');
        table.string('status', 20).notNullable().defaultTo('published');
        table.datetime('createdAt').defaultTo(knex.fn.now());
        table.datetime('updatedAt').defaultTo(knex.fn.now());
        table.index(['status', 'lang']);
        table.index('sortOrder');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
    await knex.schema.dropTableIfExists('Course');
};
