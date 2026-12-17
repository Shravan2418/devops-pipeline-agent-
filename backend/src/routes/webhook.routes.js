import express from "express";

import {
    verifyGithubWebhook
} from "../middleware/verify-github-webhook.js";

import {
    handleGithubWebhook,
    inspectWebhookEvents
} from "../controllers/webhook.controller.js";

const router = express.Router();

// Development-only inspection endpoint
if (process.env.NODE_ENV !== "production") {
    router.get("/events", inspectWebhookEvents);
}

// GitHub webhook receiver
router.post(
    "/github",
    express.raw({
        type: "application/json",
        limit: "1mb"
    }),
    verifyGithubWebhook,
    handleGithubWebhook
);

export default router;
