import "dotenv/config";

import { pool } from "./config/database.js";

import {
    claimNextWebhookEvent
} from "./services/webhook/webhook-queue.service.js";

const deliveryId = `deploysage-concurrency-${Date.now()}`;

try {
    const inserted = await pool.query(
        `
        INSERT INTO webhook_events (
            delivery_id,
            event_name,
            action,
            repository,
            event_data,
            status
        )
        VALUES (
            $1,
            'workflow_run',
            'completed',
            'test/concurrency',
            '{"runId":123,"workflowId":456}',
            'queued'
        )
        RETURNING id
        `,
        [deliveryId]
    );

    const eventId = inserted.rows[0].id;

    console.log("Created test event:", eventId);

    // Two workers attempt to claim simultaneously.
    const [worker1, worker2] = await Promise.all([
        claimNextWebhookEvent(),
        claimNextWebhookEvent()
    ]);

    console.log("\nWORKER 1:", worker1?.id ?? "No event claimed");
    console.log("WORKER 2:", worker2?.id ?? "No event claimed");

    const claimed = [worker1, worker2].filter(Boolean);

    if (
        claimed.length !== 1 ||
        String(claimed[0].id) !== String(eventId)
    ) {
        throw new Error("Concurrent claim test failed.");
    }

    console.log("\nCONCURRENCY TEST PASSED!");
    console.log("Exactly one worker claimed the event.");

} catch (error) {
    console.error("\nCONCURRENCY TEST FAILED:", error.message);
    process.exitCode = 1;
} finally {
    await pool.query(
        "DELETE FROM webhook_events WHERE delivery_id = $1",
        [deliveryId]
    );

    await pool.end();
}