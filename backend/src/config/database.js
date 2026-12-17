import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

// PostgreSQL connection pool
export const pool = new Pool({
    host: process.env.PGHOST,
    port: Number(process.env.PGPORT || 5432),
    database: process.env.PGDATABASE,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,

    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000
});

// Handle unexpected idle connection errors
pool.on("error", (error) => {
    console.error(
        "Unexpected PostgreSQL connection error:",
        error.message
    );
});

// Test database connectivity
export const testDatabaseConnection = async () => {
    const result = await pool.query(`
        SELECT
            current_database() AS database,
            current_user AS username,
            NOW() AS connected_at
    `);

    return result.rows[0];
};
