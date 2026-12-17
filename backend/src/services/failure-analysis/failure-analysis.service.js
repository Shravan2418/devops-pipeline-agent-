import { pool } from "../../config/database.js";
import { getWorkflowJobLogs } from "../github/workflow-log.service.js";
import { analyzeFailureLogs } from "./failure-analysis-engine.service.js";

const FAILURE_CONCLUSIONS = new Set([
    "failure",
    "timed_out",
    "startup_failure",
    "action_required"
]);

export const analyzePipelineJobFailure = async (
    pipelineRunId,
    githubJobId,
    { skipIfCompleted = false } = {}
) => {
    if (
        !Number.isSafeInteger(Number(pipelineRunId)) ||
        Number(pipelineRunId) <= 0 ||
        !Number.isSafeInteger(Number(githubJobId)) ||
        Number(githubJobId) <= 0
    ) {
        const error = new Error("Invalid pipeline run ID or GitHub job ID.");
        error.status = 400;
        throw error;
    }

    const jobResult = await pool.query(
        `
        SELECT
            pr.id AS pipeline_run_id,
            pr.repository,
            pr.github_run_id,
            pj.github_job_id,
            pj.job_name,
            pj.conclusion
        FROM pipeline_runs pr
        INNER JOIN pipeline_jobs pj
            ON pj.pipeline_run_id = pr.id
        WHERE pr.id = $1
          AND pj.github_job_id = $2
        LIMIT 1
        `,
        [Number(pipelineRunId), Number(githubJobId)]
    );

    if (jobResult.rowCount === 0) {
        const error = new Error(
            "Pipeline job was not found."
        );
        error.status = 404;
        throw error;
    }

    const job = jobResult.rows[0];

    // Avoid duplicate analysis from workflow_job and workflow_run events.
    if (skipIfCompleted) {
        const existing = await pool.query(
            `
            SELECT *
            FROM failure_analyses
            WHERE repository = $1
              AND github_job_id = $2
              AND analysis_status = 'completed'
            LIMIT 1
            `,
            [job.repository, job.github_job_id]
        );

        if (existing.rowCount > 0) {
            return {
                analysis: existing.rows[0],
                logsTruncated: false,
                skipped: true
            };
        }
    }

    if (!FAILURE_CONCLUSIONS.has(job.conclusion)) {
        const error = new Error(
            "Failure analysis is only available for failed jobs."
        );
        error.status = 409;
        throw error;
    }

    const repositoryParts = job.repository.split("/");

    if (repositoryParts.length !== 2) {
        throw new Error("Invalid repository information.");
    }

    const [owner, repo] = repositoryParts;

    const logs = await getWorkflowJobLogs(
        owner,
        repo,
        Number(job.github_job_id)
    );

    const analysis = await analyzeFailureLogs(logs.logText);

    const savedResult = await pool.query(
        `
        INSERT INTO failure_analyses (
            pipeline_run_id,
            repository,
            github_run_id,
            github_job_id,
            job_name,
            failure_conclusion,
            failure_category,
            severity,
            summary,
            root_cause,
            recommended_fixes,
            evidence,
            log_excerpt,
            confidence_score,
            analysis_status,
            analysis_provider,
            analysis_model,
            last_analyzed_at,
            updated_at
        )
        VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
            $11::jsonb, $12::jsonb, $13, $14, 'completed',
            $15, $16, NOW(), NOW()
        )
        ON CONFLICT (repository, github_job_id)
        DO UPDATE SET
            pipeline_run_id = EXCLUDED.pipeline_run_id,
            github_run_id = EXCLUDED.github_run_id,
            job_name = EXCLUDED.job_name,
            failure_conclusion = EXCLUDED.failure_conclusion,
            failure_category = EXCLUDED.failure_category,
            severity = EXCLUDED.severity,
            summary = EXCLUDED.summary,
            root_cause = EXCLUDED.root_cause,
            recommended_fixes = EXCLUDED.recommended_fixes,
            evidence = EXCLUDED.evidence,
            log_excerpt = EXCLUDED.log_excerpt,
            confidence_score = EXCLUDED.confidence_score,
            analysis_status = 'completed',
            analysis_provider = EXCLUDED.analysis_provider,
            analysis_model = EXCLUDED.analysis_model,
            analysis_error = NULL,
            last_analyzed_at = NOW(),
            updated_at = NOW()
        RETURNING *
        `,
        [
            job.pipeline_run_id,
            job.repository,
            job.github_run_id,
            job.github_job_id,
            job.job_name,
            job.conclusion,
            analysis.failureCategory,
            analysis.severity,
            analysis.summary,
            analysis.rootCause,
            JSON.stringify(analysis.recommendedFixes),
            JSON.stringify(analysis.evidence),
            analysis.sanitizedLogText.slice(0, 12000),
            analysis.confidenceScore,
            analysis.analysisProvider,
            analysis.analysisModel
        ]
    );

    return {
        analysis: savedResult.rows[0],
        logsTruncated: analysis.logsTruncated
    };
};
