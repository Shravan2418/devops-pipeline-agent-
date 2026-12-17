import { pool } from "../../config/database.js";

/**
 * Atomically claim the next available webhook event.
 * SKIP LOCKED prevents concurrent workers from claiming the same event.
 */
export const claimNextWebhookEvent = async () => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const result = await client.query(`
            WITH next_event AS (
                SELECT id
                FROM webhook_events
                WHERE status = 'queued'
                  AND next_attempt_at <= NOW()
                ORDER BY received_at ASC, id ASC
                LIMIT 1
                FOR UPDATE SKIP LOCKED
            )
            UPDATE webhook_events AS event
            SET
                status = 'processing',
                attempts = event.attempts + 1,
                processing_started_at = NOW(),
                last_error = NULL
            FROM next_event
            WHERE event.id = next_event.id
            RETURNING
                event.id,
                event.delivery_id,
                event.event_name,
                event.action,
                event.repository,
                event.sender,
                event.event_data,
                event.attempts,
                event.received_at,
                event.processing_started_at
        `);

        await client.query("COMMIT");

        if (result.rowCount === 0) {
            return null;
        }

        const row = result.rows[0];

        return {
            id: row.id,
            deliveryId: row.delivery_id,
            eventName: row.event_name,
            action: row.action,
            repository: row.repository,
            sender: row.sender,
            eventData: row.event_data,
            attempts: row.attempts,
            receivedAt: row.received_at,
            processingStartedAt: row.processing_started_at
        };
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

/**
 * Mark an event as successfully processed.
 */
export const markWebhookEventProcessed = async (
    eventId,
    processingResult
) => {
    const result = await pool.query(
        `
        UPDATE webhook_events
        SET
            status = 'processed',
            processing_result = $1::jsonb,
            processed_at = NOW(),
            processing_started_at = NULL,
            last_error = NULL
        WHERE id = $2
          AND status = 'processing'
        RETURNING id, status, processed_at
        `,
        [JSON.stringify(processingResult), eventId]
    );

    if (result.rowCount === 0) {
        throw new Error(
            `Could not mark webhook event ${eventId} as processed.`
        );
    }

    return result.rows[0];
};

/**
 * Schedule a retry or permanently fail an event after max attempts.
 * Retry delays: 30, 60, 120, 240 seconds, up to 15 minutes.
 */
export const retryOrFailWebhookEvent = async (
    eventId,
    error,
    maxAttempts = 5
) => {
    const errorMessage = String(
        error?.message || error || "Unknown processing error"
    ).slice(0, 4000);

    const result = await pool.query(
        `
        UPDATE webhook_events
        SET
            status = CASE
                WHEN attempts >= $2 THEN 'failed'
                ELSE 'queued'
            END,
            next_attempt_at = CASE
                WHEN attempts >= $2 THEN next_attempt_at
                ELSE NOW() + (
                    LEAST(
                        30 * POWER(2, GREATEST(attempts - 1, 0)),
                        900
                    )::double precision * INTERVAL '1 second'
                )
            END,
            processing_started_at = NULL,
            last_error = $1
        WHERE id = $3
          AND status = 'processing'
        RETURNING id, status, attempts, next_attempt_at, last_error
        `,
        [errorMessage, maxAttempts, eventId]
    );

    if (result.rowCount === 0) {
        throw new Error(
            `Could not update webhook event ${eventId} after failure.`
        );
    }

    return result.rows[0];
};