import { pool } from "../../config/database.js";

import {
    claimNextWebhookEvent,
    markWebhookEventProcessed,
    retryOrFailWebhookEvent
} from "./webhook-queue.service.js";

import {
    processGithubWebhookEvent
} from "./webhook-processor.service.js";

const POLL_INTERVAL_MS = 3000;
const MAX_ATTEMPTS = 5;
const STALE_AFTER_MINUTES = 10;

let stopping = false;
let workerPromise = null;

const sleep = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Recover events abandoned by a crashed worker.
 */
export const recoverStaleWebhookEvents = async () => {
    const result = await pool.query(
        `
        UPDATE webhook_events
        SET
            status = CASE
                WHEN attempts >= $1 THEN 'failed'
                ELSE 'queued'
            END,
            next_attempt_at = NOW(),
            processing_started_at = NULL,
            last_error = COALESCE(
                last_error,
                'Worker interrupted. Event recovered after timeout.'
            )
        WHERE status = 'processing'
          AND processing_started_at <
              NOW() - ($2::integer * INTERVAL '1 minute')
        RETURNING id, status, attempts
        `,
        [MAX_ATTEMPTS, STALE_AFTER_MINUTES]
    );

    return result.rows;
};

/**
 * Claim and process one event.
 * Useful for both background execution and testing.
 */
export const processNextWebhookEvent = async () => {
    const event = await claimNextWebhookEvent();

    if (!event) {
        return {
            claimed: false,
            message: "No queued events available."
        };
    }

    console.log(`[WebhookWorker] Processing event ${event.id}`);

    try {
        const processingResult =
            await processGithubWebhookEvent(event);

        const saved = await markWebhookEventProcessed(
            event.id,
            processingResult
        );

        console.log(
            `[WebhookWorker] Event ${event.id} completed successfully.`
        );

        return {
            claimed: true,
            success: true,
            eventId: event.id,
            status: saved.status,
            result: processingResult
        };
    } catch (error) {
        console.error(
            `[WebhookWorker] Event ${event.id} failed:`,
            error.message
        );

        const retryResult = await retryOrFailWebhookEvent(
            event.id,
            error,
            MAX_ATTEMPTS
        );

        return {
            claimed: true,
            success: false,
            eventId: event.id,
            status: retryResult.status,
            attempts: retryResult.attempts,
            error: retryResult.last_error
        };
    }
};

/**
 * Continuously poll PostgreSQL and process queued events.
 */
const runWorkerLoop = async () => {
    console.log("[WebhookWorker] Background worker started.");

    while (!stopping) {
        try {
            const result = await processNextWebhookEvent();

            if (!result.claimed) {
                await sleep(POLL_INTERVAL_MS);
            }
        } catch (error) {
            console.error(
                "[WebhookWorker] Worker loop error:",
                error.message
            );

            await sleep(POLL_INTERVAL_MS);
        }
    }

    console.log("[WebhookWorker] Background worker stopped.");
};

/**
 * Start the worker once during application startup.
 */
export const startWebhookWorker = async () => {
    if (workerPromise) {
        return;
    }

    stopping = false;

    const recovered = await recoverStaleWebhookEvents();

    if (recovered.length > 0) {
        console.log(
            `[WebhookWorker] Recovered ${recovered.length} stale events.`
        );
    }

    workerPromise = runWorkerLoop();
};

/**
 * Gracefully stop the worker during server shutdown.
 */
export const stopWebhookWorker = async () => {
    stopping = true;

    if (workerPromise) {
        await workerPromise;
        workerPromise = null;
    }
};