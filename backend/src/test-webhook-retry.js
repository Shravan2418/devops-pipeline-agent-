import "dotenv/config";

import { pool } from "./config/database.js";

import {
    retryOrFailWebhookEvent
} from "./services/webhook/webhook-queue.service.js";

const deliveryId = `deploysage-retry-test-${Date.now()}`;

try {
    // Create an isolated event currently marked as processing.
    const inserted = await pool.query(
        `
        INSERT INTO webhook_events (
            delivery_id,
            event_name,
            action,
            repository,
            sender,
            event_data,
            status,
            attempts,
            processing_started_at
        )
        VALUES (
            $1,
            'workflow_run',
            'completed',
            'invalid-repository-format',
            'deploysage-test',
            $2::jsonb,
            'processing',
            1,
            NOW()
        )
        RETURNING id
        `,
        [
            deliveryId,
            JSON.stringify({
                runId: 300001,
                status: "completed",
                conclusion: "failure"
            })
        ]
    );

    const eventId = inserted.rows[0].id;

    console.log("Created test event:", eventId);

    // Test temporary failure and retry scheduling.
    const retryResult = await retryOrFailWebhookEvent(
        eventId,
        new Error("Simulated temporary processing failure"),
        5
    );

    console.log("\nFIRST RETRY RESULT:");
    console.log(retryResult);

    const retryScheduled =
        retryResult.status === "queued" &&
        retryResult.attempts === 1 &&
        new Date(retryResult.next_attempt_at).getTime() > Date.now();

    if (!retryScheduled) {
        throw new Error("Retry scheduling test failed.");
    }

    console.log("\nRETRY SCHEDULING TEST PASSED!");

    // Simulate an event that has reached its fifth attempt.
    await pool.query(
        `
        UPDATE webhook_events
        SET
            status = 'processing',
            attempts = 5,
            processing_started_at = NOW()
        WHERE id = $1
        `,
        [eventId]
    );

    const finalResult = await retryOrFailWebhookEvent(
        eventId,
        new Error("Simulated final processing failure"),
        5
    );

    console.log("\nMAXIMUM ATTEMPTS RESULT:");
    console.log(finalResult);

    if (finalResult.status !== "failed") {
        throw new Error("Maximum attempts test failed.");
    }

    console.log("\nMAXIMUM ATTEMPTS TEST PASSED!");

} catch (error) {
    console.error("\nRETRY TEST FAILED:", error.message);
    process.exitCode = 1;
} finally {
    await pool.end();
}