CREATE TABLE IF NOT EXISTS webhook_events (
    id BIGSERIAL PRIMARY KEY,

    delivery_id VARCHAR(255) NOT NULL UNIQUE,

    event_name VARCHAR(100) NOT NULL
        CHECK (event_name IN ('workflow_run', 'workflow_job')),

    action VARCHAR(100),

    repository VARCHAR(255) NOT NULL,

    sender VARCHAR(255),

    event_data JSONB NOT NULL,

    status VARCHAR(30) NOT NULL DEFAULT 'queued'
        CHECK (status IN (
            'queued',
            'processing',
            'processed',
            'failed'
        )),

    attempts INTEGER NOT NULL DEFAULT 0,

    last_error TEXT,

    received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    processed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_webhook_events_repository
ON webhook_events(repository);

CREATE INDEX IF NOT EXISTS idx_webhook_events_status
ON webhook_events(status);

CREATE INDEX IF NOT EXISTS idx_webhook_events_created_at
ON webhook_events(created_at DESC);

COMMENT ON TABLE webhook_events IS
'Stores GitHub Actions webhook events for DeploySage AI processing.';