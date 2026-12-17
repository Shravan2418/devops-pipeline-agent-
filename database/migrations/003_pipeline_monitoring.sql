CREATE TABLE IF NOT EXISTS pipeline_runs (
    id BIGSERIAL PRIMARY KEY,
    repository VARCHAR(255) NOT NULL,
    github_run_id BIGINT NOT NULL,
    github_workflow_id BIGINT,
    workflow_name VARCHAR(255),
    run_number BIGINT,
    display_title TEXT,
    branch VARCHAR(255),
    event_name VARCHAR(100),
    status VARCHAR(50) NOT NULL,
    conclusion VARCHAR(50),
    commit_sha VARCHAR(64),
    actor VARCHAR(255),
    run_url TEXT,
    created_at_github TIMESTAMPTZ,
    updated_at_github TIMESTAMPTZ,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    raw_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    first_seen_at TIMESTAMPTZ DEFAULT NOW(),
    last_synced_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(repository, github_run_id)
);

CREATE INDEX IF NOT EXISTS idx_pipeline_runs_repository
ON pipeline_runs(repository);

CREATE INDEX IF NOT EXISTS idx_pipeline_runs_status
ON pipeline_runs(status);

CREATE INDEX IF NOT EXISTS idx_pipeline_runs_created
ON pipeline_runs(created_at_github DESC);


CREATE TABLE IF NOT EXISTS pipeline_jobs (
    id BIGSERIAL PRIMARY KEY,
    pipeline_run_id BIGINT NOT NULL
        REFERENCES pipeline_runs(id) ON DELETE CASCADE,
    repository VARCHAR(255) NOT NULL,
    github_job_id BIGINT NOT NULL,
    job_name VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL,
    conclusion VARCHAR(50),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    runner_name VARCHAR(255),
    runner_group_name VARCHAR(255),
    steps JSONB NOT NULL DEFAULT '[]'::jsonb,
    raw_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(repository, github_job_id)
);

CREATE INDEX IF NOT EXISTS idx_pipeline_jobs_run
ON pipeline_jobs(pipeline_run_id);

CREATE INDEX IF NOT EXISTS idx_pipeline_jobs_status
ON pipeline_jobs(status);
