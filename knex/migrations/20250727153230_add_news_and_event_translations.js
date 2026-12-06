/**
 * Placeholder for a migration that was applied to the development database
 * but whose file was missing from the repository, which made Knex report the
 * migration directory as corrupt and blocked all later migrations.
 *
 * The schema changes it made are already present, so this file intentionally
 * performs no operations. It only restores the migration history.
 *
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function () {};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function () {};
