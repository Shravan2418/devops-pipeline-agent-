import "dotenv/config";

import app from "./app.js";
import pool from "./config/database.js";

import {
    startWebhookWorker,
    stopWebhookWorker
} from "./services/webhook/webhook-worker.service.js";

const PORT = Number(process.env.PORT || 5000);

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
    throw new Error("Invalid server port configuration.");
}

let server = null;
let isShuttingDown = false;

// Gracefully shut down the application.
const shutdown = async (signal) => {
    if (isShuttingDown) {
        return;
    }

    isShuttingDown = true;

    console.log(`\nReceived ${signal}. Shutting down...`);

    try {
        // Stop accepting new HTTP requests.
        if (server) {
            await new Promise((resolve, reject) => {
                server.close((error) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve();
                    }
                });
            });
        }

        // Wait for the webhook worker to stop.
        await stopWebhookWorker();

        // Close the shared PostgreSQL pool.
        await pool.end();

        console.log("HTTP server stopped.");
        console.log("Webhook worker stopped.");
        console.log("PostgreSQL connections closed.");
        console.log("DeploySage AI shutdown complete.");

        process.exitCode = 0;
    } catch (error) {
        console.error("Shutdown error:", error.message);
        process.exitCode = 1;
    }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

// Start the background worker and HTTP server.
const startServer = async () => {
    await startWebhookWorker();

    server = app.listen(PORT, () => {
        console.log("--------------------------------------");
        console.log("DeploySage AI Backend Started");
        console.log(`Server: http://localhost:${PORT}`);
        console.log("Authentication API: /api/auth");
        console.log("GitHub API: /api/github");
        console.log("Webhook API: /api/webhooks/github");
        console.log("Pipeline API: /api/pipelines");
        console.log("Failure Analysis API: /api/failure-analysis");
        console.log("Webhook Worker: RUNNING");
        console.log("--------------------------------------");
    });
};

startServer().catch(async (error) => {
    console.error("Backend startup failed:", error.message);

    try {
        await stopWebhookWorker();
        await pool.end();
    } catch (shutdownError) {
        console.error("Cleanup error:", shutdownError.message);
    }

    process.exitCode = 1;
});