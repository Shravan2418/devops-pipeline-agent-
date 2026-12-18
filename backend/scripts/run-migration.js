import { readFile } from "node:fs/promises";
import { pool } from "../src/config/database.js";

// Explicitly map approved migrations to their actual locations.
const migrations = {
    "001_webhook_events.sql":
        new URL("../../database/schema/001_webhook_events.sql", import.meta.url),

    "002_webhook_worker.sql":
        new URL("../../database/migrations/002_webhook_worker.sql", import.meta.url),

    "003_pipeline_monitoring.sql":
        new URL("../../database/migrations/003_pipeline_monitoring.sql", import.meta.url),

    "004_failure_analysis.sql":
        new URL("../../database/migrations/004_failure_analysis.sql", import.meta.url)
};

const migrationName = process.argv[2];
const migrationUrl = migrations[migrationName];

if (!migrationUrl) {
    console.error("Unknown migration. Specify an approved migration filename.");
    process.exitCode = 1;
} else {
    let client;

    try {
        const sql = (await readFile(migrationUrl, "utf8"))
            .replace(/^\uFEFF/, "");

        client = await pool.connect();

        await client.query("BEGIN");
        await client.query(sql);
        await client.query("COMMIT");

        console.log(`${migrationName} completed successfully!`);
    } catch (error) {
        if (client) {
            await client.query("ROLLBACK");
        }

        console.error("Migration failed:", error.message);
        process.exitCode = 1;
    } finally {
        client?.release();
        await pool.end();
    }
}