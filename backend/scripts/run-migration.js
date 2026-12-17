import { readFile } from "node:fs/promises";
import { pool } from "../src/config/database.js";

const migrationName = process.argv[2];

if (!migrationName || !/^\d{3}_[\w-]+\.sql$/.test(migrationName)) {
    console.error("Invalid migration filename.");
    process.exitCode = 1;
} else {
    const client = await pool.connect();

    try {
        const sql = (await readFile(
            new URL(`../../database/migrations/${migrationName}`, import.meta.url),
            "utf8"
        )).replace(/^\uFEFF/, "");

        const statements = sql
            .split(";")
            .map(statement => statement.trim())
            .filter(Boolean);

        await client.query("BEGIN");

        for (const statement of statements) {
            await client.query(statement);
        }

        await client.query("COMMIT");
        console.log(`${migrationName} completed successfully!`);
    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Migration failed:", error.message);
        process.exitCode = 1;
    } finally {
        client.release();
        await pool.end();
    }
}
