import { pool } from "../../config/database.js";

export const getPipelineRuns = async ({
    repository,
    status,
    branch,
    limit = 20,
    offset = 0
} = {}) => {
    const conditions = [];
    const values = [];

    if (repository) {
        values.push(repository);
        conditions.push(`repository = $${values.length}`);
    }

    if (status) {
        values.push(status);
        conditions.push(`status = $${values.length}`);
    }

    if (branch) {
        values.push(branch);
        conditions.push(`branch = $${values.length}`);
    }

    const where = conditions.length
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

    const count = await pool.query(
        `SELECT COUNT(*) FROM pipeline_runs ${where}`,
        values
    );

    values.push(limit, offset);

    const result = await pool.query(
        `
        SELECT *
        FROM pipeline_runs
        ${where}
        ORDER BY created_at_github DESC NULLS LAST
        LIMIT $${values.length - 1}
        OFFSET $${values.length}
        `,
        values
    );

    return {
        total: Number(count.rows[0].count),
        runs: result.rows
    };
};

export const getPipelineStats = async (repository) => {
    const result = await pool.query(
        `
        SELECT
            COUNT(*) AS total_runs,
            COUNT(*) FILTER (
                WHERE conclusion = 'success'
            ) AS successful_runs,
            COUNT(*) FILTER (
                WHERE conclusion IN (
                    'failure', 'timed_out',
                    'startup_failure', 'action_required'
                )
            ) AS failed_runs,
            COUNT(*) FILTER (
                WHERE status IN (
                    'queued', 'in_progress',
                    'waiting', 'pending'
                )
            ) AS active_runs
        FROM pipeline_runs
        WHERE ($1::text IS NULL OR repository = $1)
        `,
        [repository || null]
    );

    const stats = result.rows[0];

    return {
        totalRuns: Number(stats.total_runs),
        successfulRuns: Number(stats.successful_runs),
        failedRuns: Number(stats.failed_runs),
        activeRuns: Number(stats.active_runs)
    };
};

export const getPipelineRunDetails = async (runId) => {
    const result = await pool.query(
        `
        SELECT *
        FROM pipeline_runs
        WHERE id = $1
        `,
        [runId]
    );

    return result.rows[0] || null;
};

export const getPipelineRunJobs = async (runId) => {
    const result = await pool.query(
        `
        SELECT *
        FROM pipeline_jobs
        WHERE pipeline_run_id = $1
        ORDER BY id ASC
        `,
        [runId]
    );

    return result.rows;
};
