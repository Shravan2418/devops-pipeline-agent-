import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";

import githubRoutes from "./routes/github.routes.js";
import webhookRoutes from "./routes/webhook.routes.js";

import pipelineRoutes from "./routes/pipeline.routes.js";
import failureAnalysisRoutes from "./routes/failure-analysis.routes.js";

import {
    startWebhookWorker,
    stopWebhookWorker
} from "./services/webhook/webhook-worker.service.js";

import { pool } from "./config/database.js";

const app = express();
const PORT = process.env.PORT || 5000;

let server = null;
let isShuttingDown = false;

app.use(helmet());

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));

// Webhook routes must receive the raw body.
// Register BEFORE express.json().
app.use("/api/webhooks", webhookRoutes);

// Parse JSON for other API requests.
app.use(express.json({ limit: "1mb" }));

// GitHub integration APIs.
app.use("/api/github", githubRoutes);
app.use("/api/pipelines", pipelineRoutes);
app.use("/api/failure-analysis", failureAnalysisRoutes);

// Health check.
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "DeploySage AI backend is running!",
        service: "DeploySage AI",
        timestamp: new Date().toISOString()
    });
});

// Root endpoint.
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to DeploySage AI API",
        version: "1.0.0"
    });
});

/**
 * Gracefully shut down the HTTP server,
 * background worker and PostgreSQL pool.
 */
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

        // Wait for the worker's current operation to finish.
        await stopWebhookWorker();

        // Close PostgreSQL connections.
        await pool.end();

        console.log("HTTP server stopped.");
        console.log("Webhook worker stopped.");
        console.log("PostgreSQL connections closed.");
        console.log("DeploySage AI shutdown complete.");

        process.exitCode = 0;
    } catch (error) {
        console.error("Shutdown error:", error);
        process.exitCode = 1;
    }
};

// Handle terminal interruption and system shutdown.
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

/**
 * Start the background worker and HTTP server.
 */
const startServer = async () => {
    // Recover stale events and start queue processing.
    await startWebhookWorker();

    server = app.listen(PORT, () => {
        console.log("--------------------------------------");
        console.log("DeploySage AI Backend Started");
        console.log(`Server: http://localhost:${PORT}`);
        console.log("GitHub API: /api/github");
        console.log("Webhook API: /api/webhooks/github");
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
