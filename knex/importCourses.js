/* eslint-disable no-console */
/**
 * Imports the public YouTube playlists of the IIT channels into the `Course`
 * table. Existing rows are matched by `playlistId`; only the YouTube-derived
 * fields (title, thumbnail, lesson count, channel) are refreshed so that any
 * editorial changes made in the admin panel are preserved.
 *
 * Usage: node knex/importCourses.js
 */
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const knexConfig = require('./knexfile');
const knex = require('knex')(knexConfig.development);
const { importCourses } = require('../src/lib/courseImporter');

async function main() {
    const summary = await importCourses(knex);

    summary.channels.forEach((channel) => {
        if (channel.error) {
            console.error(`${channel.name}: ${channel.error}`);
            return;
        }
        console.log(
            `${channel.name}: ${channel.found} playlists (${channel.added} new, ${channel.updated} updated)`
        );
    });

    const total = await knex('Course').count({ count: '*' }).first();
    console.log(`Done. Course table now has ${total?.count ?? 0} rows.`);
}

main()
    .catch((error) => {
        console.error('Import failed:', error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await knex.destroy();
    });
