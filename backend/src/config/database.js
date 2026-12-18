import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

// Support both authentication (DB_*) and pipeline (PG*) settings.
const host = process.env.DB_HOST || process.env.PGHOST || "127.0.0.1";
const port = Number(process.env.DB_PORT || process.env.PGPORT || 5432);
const database = process.env.DB_NAME || process.env.PGDATABASE;
const user = process.env.DB_USER || process.env.PGUSER;
const password = process.env.DB_PASSWORD || process.env.PGPASSWORD;

// Validate database configuration.
const missingVariables = [];

if (!database) missingVariables.push("DB_NAME or PGDATABASE");
if (!user) missingVariables.push("DB_USER or PGUSER");
if (!password) missingVariables.push("DB_PASSWORD or PGPASSWORD");

if (missingVariables.length > 0) {
    throw new Error(
        `Missing PostgreSQL configuration: ${missingVariables.join(", ")}`
    );
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Invalid PostgreSQL port configuration.");
}

// Create one shared PostgreSQL connection pool.
const pool = new Pool({
    host,
    port,
    database,
    user,
    password,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000
});

// Handle unexpected connection errors.
pool.on("error", (error) => {
    console.error("Unexpected PostgreSQL pool error:", error.message);
});

// Test database connectivity.
export const testDatabaseConnection = async () => {
    const result = await pool.query(`
        SELECT
            current_database() AS database,
            current_user AS username,
            NOW() AS connected_at
    `);

    return result.rows[0];
};

// Support both import styles.
export { pool };
export default pool;