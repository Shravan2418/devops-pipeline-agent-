import { pool } from "../../config/database.js";

/**
 * Store a validated GitHub webhook event in PostgreSQL.
 */
export const enqueueGithubWebhookEvent = async ({
    eventName,
    deliveryId,
    payload
}) => {

    if (!eventName || !deliveryId || !payload) {
        const error = new Error(
            "Event name, delivery ID and payload are required."
        );
        error.status = 400;
        throw error;
    }

    const repository = payload.repository?.full_name;

    if (!repository) {
        const error = new Error(
            "Repository information is missing."
        );
        error.status = 400;
        throw error;
    }

    let eventData;

    // Process workflow run events
    if (eventName === "workflow_run") {
        const run = payload.workflow_run;

        if (!run?.id || !run?.workflow_id) {
            const error = new Error(
                "Workflow run information is missing."
            );
            error.status = 400;
            throw error;
        }

        eventData = {
            runId: run.id,
            workflowId: run.workflow_id,
            workflowName: run.name,
            status: run.status,
            conclusion: run.conclusion,
            branch: run.head_branch,
            commitSha: run.head_sha
        };
    }

    // Process workflow job events
    else if (eventName === "workflow_job") {
        const job = payload.workflow_job;

        if (!job?.id || !job?.run_id) {
            const error = new Error(
                "Workflow job information is missing."
            );
            error.status = 400;
            throw error;
        }

        eventData = {
            jobId: job.id,
            runId: job.run_id,
            jobName: job.name,
            status: job.status,
            conclusion: job.conclusion
        };
    }

    else {
        const error = new Error("Unsupported GitHub event.");
        error.status = 400;
        throw error;
    }

    // Persist event and prevent duplicate deliveries.
    const result = await pool.query(
        `
        INSERT INTO webhook_events (
            delivery_id,
            event_name,
            action,
            repository,
            sender,
            event_data,
            status
        )
        VALUES ($1, $2, $3, $4, $5, $6, 'queued')
        ON CONFLICT (delivery_id) DO NOTHING
        RETURNING id, received_at
        `,
        [
            deliveryId,
            eventName,
            payload.action || null,
            repository,
            payload.sender?.login || null,
            JSON.stringify(eventData)
        ]
    );

    // Duplicate delivery already exists in PostgreSQL.
    if (result.rowCount === 0) {
        return {
            accepted: true,
            duplicate: true,
            queued: false,
            message: "Webhook delivery was already received."
        };
    }

    const insertedEvent = result.rows[0];

    console.log("GitHub event stored in PostgreSQL.");
    console.log("Event:", eventName);
    console.log("Repository:", repository);
    console.log("Database event ID:", insertedEvent.id);

    return {
        accepted: true,
        duplicate: false,
        queued: true,
        eventId: insertedEvent.id,
        status: "queued",
        event: {
            deliveryId,
            eventName,
            action: payload.action || null,
            repository,
            sender: payload.sender?.login || null,
            receivedAt: insertedEvent.received_at,
            data: eventData
        }
    };
};

/**
 * Retrieve pending webhook events from PostgreSQL.
 */
export const getPendingWebhookEvents = async () => {
    const result = await pool.query(
        `
        SELECT
            id,
            delivery_id,
            event_name,
            action,
            repository,
            sender,
            event_data,
            status,
            attempts,
            received_at
        FROM webhook_events
        WHERE status = 'queued'
        ORDER BY received_at DESC
        LIMIT 100
        `
    );

    return result.rows.map((row) => ({
        id: row.id,
        deliveryId: row.delivery_id,
        eventName: row.event_name,
        action: row.action,
        repository: row.repository,
        sender: row.sender,
        data: row.event_data,
        status: row.status,
        attempts: row.attempts,
        receivedAt: row.received_at
    }));
};
