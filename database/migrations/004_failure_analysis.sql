CREATE TABLE IF NOT EXISTS failure_analyses (
    id BIGSERIAL PRIMARY KEY,

    pipeline_run_id BIGINT NOT NULL
        REFERENCES pipeline_runs(id) ON DELETE CASCADE,

    repository VARCHAR(255) NOT NULL,
    github_run_id BIGINT NOT NULL,
    github_job_id BIGINT NOT NULL,
    job_name VARCHAR(255),
    failure_conclusion VARCHAR(50),

    failure_category VARCHAR(100),

    severity VARCHAR(20) NOT NULL DEFAULT 'unknown'
        CHECK (severity IN ('low', 'medium', 'high', 'critical', 'unknown')),

    summary TEXT,
    root_cause TEXT,

    recommended_fixes JSONB NOT NULL DEFAULT '[]'::jsonb,
    evidence JSONB NOT NULL DEFAULT '[]'::jsonb,

    log_excerpt TEXT,

    confidence_score NUMERIC(5,2)
        CHECK (confidence_score >= 0 AND confidence_score <= 100),

    analysis_status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (analysis_status IN ('pending', 'completed', 'failed')),

    analysis_provider VARCHAR(100),
    analysis_model VARCHAR(150),
    analysis_error TEXT,

    last_analyzed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(repository, github_job_id)
);

CREATE INDEX IF NOT EXISTS idx_failure_analyses_repository
    ON failure_analyses(repository);

CREATE INDEX IF NOT EXISTS idx_failure_analyses_run
    ON failure_analyses(github_run_id);

CREATE INDEX IF NOT EXISTS idx_failure_analyses_severity
    ON failure_analyses(severity);

CREATE INDEX IF NOT EXISTS idx_failure_analyses_created
    ON failure_analyses(created_at DESC);
