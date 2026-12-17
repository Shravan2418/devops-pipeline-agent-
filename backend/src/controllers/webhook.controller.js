import {
    enqueueGithubWebhookEvent,
    getPendingWebhookEvents
} from "../services/webhook/webhook-event.service.js";

const SUPPORTED_EVENTS = new Set([
    "workflow_run",
    "workflow_job"
]);

export const handleGithubWebhook = async (req, res) => {
    try {
        const eventName = req.get("x-github-event");
        const deliveryId = req.get("x-github-delivery");

        const payload = JSON.parse(req.body.toString("utf8"));

        if (!SUPPORTED_EVENTS.has(eventName)) {
            return res.status(202).json({
                success: true,
                received: true,
                ignored: true,
                message: "Unsupported event ignored.",
                event: eventName || "unknown"
            });
        }

        const result = await enqueueGithubWebhookEvent({
            eventName,
            deliveryId,
            payload
        });

        return res.status(202).json({
            success: true,
            received: true,
            ...result
        });

    } catch (error) {
        console.error("Webhook processing error:", error.message);

        return res.status(error.status || 500).json({
            success: false,
            message: error.message || "Webhook processing failed."
        });
    }
};

// Development-only database event inspection
export const inspectWebhookEvents = async (req, res) => {
    if (process.env.NODE_ENV === "production") {
        return res.status(404).json({
            success: false,
            message: "Endpoint not available."
        });
    }

    try {
        const events = await getPendingWebhookEvents();

        return res.status(200).json({
            success: true,
            count: events.length,
            data: events
        });

    } catch (error) {
        console.error("Webhook inspection error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve webhook events."
        });
    }
};
