/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
    await knex.schema.alterTable('NewsAndEvent', (table) => {
        table.text('description').notNullable().alter();
    });

    await knex.schema.alterTable('FAQ', (table) => {
        table.text('answer').notNullable().alter();
    });

    await knex.schema.alterTable('DhammaLecture', (table) => {
        table.text('body').notNullable().alter();
    });

    await knex.schema.alterTable('Meditation', (table) => {
        table.text('body').notNullable().alter();
    });

    await knex.schema.alterTable('OurFocus', (table) => {
        table.text('body').notNullable().alter();
    });

    await knex.schema.alterTable('Testimonial', (table) => {
        table.text('description').notNullable().alter();
    });

    await knex.schema.alterTable('Card', (table) => {
        table.text('description').notNullable().alter();
    });

    await knex.schema.alterTable('Mission', (table) => {
        table.text('text').notNullable().alter();
    });

    await knex.schema.alterTable('AcademicProfile', (table) => {
        table.text('body').notNullable().alter();
        table.text('body2').nullable().alter();
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
    await knex.schema.alterTable('AcademicProfile', (table) => {
        table.string('body').notNullable().alter();
        table.string('body2').nullable().alter();
    });

    await knex.schema.alterTable('Mission', (table) => {
        table.string('text').notNullable().alter();
    });

    await knex.schema.alterTable('Card', (table) => {
        table.string('description').notNullable().alter();
    });

    await knex.schema.alterTable('Testimonial', (table) => {
        table.string('description').notNullable().alter();
    });

    await knex.schema.alterTable('OurFocus', (table) => {
        table.string('body').notNullable().alter();
    });

    await knex.schema.alterTable('Meditation', (table) => {
        table.string('body').notNullable().alter();
    });

    await knex.schema.alterTable('DhammaLecture', (table) => {
        table.string('body').notNullable().alter();
    });

    await knex.schema.alterTable('FAQ', (table) => {
        table.string('answer').notNullable().alter();
    });

    await knex.schema.alterTable('NewsAndEvent', (table) => {
        table.string('description').notNullable().alter();
    });
};
