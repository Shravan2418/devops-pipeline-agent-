import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";

import pool from "./config/database.js";
import sessionMiddleware from "./config/session.js";

import authRoutes from "./routes/authRoutes.js";
import githubRoutes from "./routes/github.routes.js";
import webhookRoutes from "./routes/webhook.routes.js";
import pipelineRoutes from "./routes/pipeline.routes.js";
import failureAnalysisRoutes from "./routes/failure-analysis.routes.js";

const app = express();

app.disable("x-powered-by");

// Configure permitted frontend origins.
const allowedOrigins = (
    process.env.CORS_ORIGINS ||
    process.env.FRONTEND_URL ||
    "http://localhost:5173"
)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(helmet());

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

// IMPORTANT: Webhook routes must precede JSON parsing.
// GitHub signature verification requires the original raw request body.
app.use("/api/webhooks", webhookRoutes);

// Restrict authentication request bodies to 10 KB.
app.use("/api/auth", express.json({ limit: "10kb" }));

// JSON parsing for the remaining API endpoints.
app.use(express.json({ limit: "1mb" }));

// Authentication sessions and routes.
app.use("/api/auth", sessionMiddleware);
app.use("/api/auth", authRoutes);

// GitHub integration.
app.use("/api/github", githubRoutes);

// Pipeline monitoring.
app.use("/api/pipelines", pipelineRoutes);

// Failure analysis.
app.use("/api/failure-analysis", failureAnalysisRoutes);

// Health check.
app.get("/api/health", async (req, res, next) => {
    try {
        await pool.query("SELECT 1");

        return res.status(200).json({
            success: true,
            status: "ok",
            service: "DeploySage AI",
            database: "connected",
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        return next(error);
    }
});

// Root endpoint.
app.get("/", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Welcome to DeploySage AI API",
        version: "1.0.0"
    });
});

// Handle unknown endpoints.
app.use((req, res) => {
    return res.status(404).json({
        success: false,
        error: {
            code: "NOT_FOUND",
            message: "The requested API endpoint was not found."
        }
    });
});

// Centralized error handling.
app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            error: {
                code: "INVALID_JSON",
                message: "Request body contains invalid JSON."
            }
        });
    }

    if (error.type === "entity.too.large") {
        return res.status(413).json({
            success: false,
            error: {
                code: "PAYLOAD_TOO_LARGE",
                message: "Request body is too large."
            }
        });
    }

    console.error("Unhandled API error:", error);

    return res.status(500).json({
        success: false,
        error: {
            code: "INTERNAL_SERVER_ERROR",
            message: "An unexpected error occurred."
        }
    });
});

export default app;