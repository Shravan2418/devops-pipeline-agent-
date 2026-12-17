import { pool } from "../../config/database.js";

export const getFailureAnalyses = async ({
    repository,
    severity,
    status,
    limit = 20,
    offset = 0
} = {}) => {
    const conditions = [];
    const values = [];

    if (repository) {
        values.push(repository);
        conditions.push(`repository = $${values.length}`);
    }

    if (severity) {
        values.push(severity);
        conditions.push(`severity = $${values.length}`);
    }

    if (status) {
        values.push(status);
        conditions.push(`analysis_status = $${values.length}`);
    }

    const where = conditions.length
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

    const count = await pool.query(
        `SELECT COUNT(*) FROM failure_analyses ${where}`,
        values
    );

    const pageValues = [...values, limit, offset];

    const result = await pool.query(
        `
        SELECT
            id, pipeline_run_id, repository,
            github_run_id, github_job_id, job_name,
            failure_conclusion, failure_category, severity,
            summary, root_cause, recommended_fixes,
            confidence_score, analysis_status,
            analysis_provider, analysis_model,
            last_analyzed_at, created_at, updated_at
        FROM failure_analyses
        ${where}
        ORDER BY last_analyzed_at DESC NULLS LAST, id DESC
        LIMIT $${pageValues.length - 1}
        OFFSET $${pageValues.length}
        `,
        pageValues
    );

    return {
        total: Number(count.rows[0].count),
        analyses: result.rows
    };
};

export const getFailureAnalysisById = async (id) => {
    const result = await pool.query(
        "SELECT * FROM failure_analyses WHERE id = $1",
        [id]
    );

    return result.rows[0] || null;
};
