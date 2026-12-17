ALTER TABLE webhook_events
    ADD COLUMN IF NOT EXISTS processing_started_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS processing_result JSONB,
    ADD COLUMN IF NOT EXISTS next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_webhook_events_ready
    ON webhook_events (next_attempt_at, received_at)
    WHERE status = 'queued';

CREATE INDEX IF NOT EXISTS idx_webhook_events_processing_started_at
    ON webhook_events (processing_started_at)
    WHERE status = 'processing';