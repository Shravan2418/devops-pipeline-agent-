import 'dotenv/config';
import app from './app.js';
import pool from './config/database.js';

const port = Number(process.env.PORT || 5000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid server port configuration.');
}

const server = app.listen(port, () => {
    console.log(`DevOps Pipeline Agent API running on port ${port}`);
});

let shuttingDown = false;

async function shutdown(signal) {
    if (shuttingDown) return;

    shuttingDown = true;
    console.log(`${signal} received. Closing server...`);

    server.close(async () => {
        try {
            await pool.end();
            console.log('Server and database pool closed.');
            process.exit(0);
        } catch (error) {
            console.error('Shutdown error:', error.message);
            process.exit(1);
        }
    });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
