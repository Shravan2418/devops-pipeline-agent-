import "dotenv/config";

import { pool } from "./config/database.js";

import {
    recoverStaleWebhookEvents
} from "./services/webhook/webhook-worker.service.js";

const deliveryPrefix = `deploysage-recovery-${Date.now()}`;

try {
    const inserted = await pool.query(
        `
        INSERT INTO webhook_events (
            delivery_id,
            event_name,
            action,
            repository,
            event_data,
            status,
            attempts,
            processing_started_at
        )
        VALUES
            ($1, 'workflow_run', 'completed', 'test/recovery',
             '{"runId":300001}', 'processing', 1,
             NOW() - INTERVAL '11 minutes'),
            ($2, 'workflow_run', 'completed', 'test/recovery',
             '{"runId":300002}', 'processing', 5,
             NOW() - INTERVAL '11 minutes')
        RETURNING id, delivery_id, attempts
        `,
        [
            `${deliveryPrefix}-retry`,
            `${deliveryPrefix}-max`
        ]
    );

    const retryEventId = inserted.rows[0].id;
    const maxEventId = inserted.rows[1].id;

    console.log("Created stale test events:");
    console.log(inserted.rows);

    const recovered = await recoverStaleWebhookEvents();

    console.log("\nRECOVERY RESULTS:");
    console.log(recovered);

    const verification = await pool.query(
        `
        SELECT id, status, attempts, processing_started_at
        FROM webhook_events
        WHERE id = ANY($1::bigint[])
        ORDER BY id
        `,
        [[retryEventId, maxEventId]]
    );

    console.log("\nDATABASE VERIFICATION:");
    console.log(verification.rows);

    const retryPassed =
        verification.rows.find(
            row => String(row.id) === String(retryEventId)
        )?.status === "queued";

    const maxPassed =
        verification.rows.find(
            row => String(row.id) === String(maxEventId)
        )?.status === "failed";

    if (!retryPassed || !maxPassed) {
        throw new Error("Crash recovery verification failed.");
    }

    console.log("\nCRASH RECOVERY TEST PASSED!");

    // Remove isolated test events.
    await pool.query(
        "DELETE FROM webhook_events WHERE id = ANY($1::bigint[])",
        [[retryEventId, maxEventId]]
    );

    console.log("Test records cleaned up.");

} catch (error) {
    console.error("\nCRASH RECOVERY TEST FAILED:", error.message);
    process.exitCode = 1;
} finally {
    await pool.end();
}