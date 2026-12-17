import { pool } from "../../config/database.js";

import {
    getWorkflowRunById
} from "../github/workflow-run.service.js";

import {
    getWorkflowJobs
} from "../github/workflow-job.service.js";

/**
 * Synchronize one GitHub workflow run and its jobs.
 * Called by the webhook processing service.
 */
export const syncPipelineRunFromWebhook = async (
    owner,
    repo,
    runId
) => {
    if (!owner || !repo || !runId) {
        throw new Error("Repository and workflow run ID are required.");
    }

    const repository = `${owner}/${repo}`;

    // Retrieve the latest workflow information from GitHub.
    const run = await getWorkflowRunById(owner, repo, runId);

    if (!run) {
        throw new Error(`Workflow run ${runId} was not found.`);
    }

    // Retrieve its latest jobs.
    const jobs = await getWorkflowJobs(owner, repo, runId);

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Insert or update the workflow run.
        const result = await client.query(
            `
            INSERT INTO pipeline_runs (
                repository,
                github_run_id,
                github_workflow_id,
                workflow_name,
                run_number,
                display_title,
                branch,
                event_name,
                status,
                conclusion,
                commit_sha,
                actor,
                run_url,
                created_at_github,
                updated_at_github,
                started_at,
                completed_at,
                raw_data
            )
            VALUES (
                $1, $2, $3, $4, $5, $6,
                $7, $8, $9, $10, $11, $12,
                $13, $14, $15, $16, $17, $18
            )
            ON CONFLICT (repository, github_run_id)
            DO UPDATE SET
                workflow_name = EXCLUDED.workflow_name,
                status = EXCLUDED.status,
                conclusion = EXCLUDED.conclusion,
                commit_sha = EXCLUDED.commit_sha,
                actor = EXCLUDED.actor,
                run_url = EXCLUDED.run_url,
                updated_at_github = EXCLUDED.updated_at_github,
                started_at = COALESCE(
                    EXCLUDED.started_at,
                    pipeline_runs.started_at
                ),
                completed_at = COALESCE(
                    EXCLUDED.completed_at,
                    pipeline_runs.completed_at
                ),
                raw_data = EXCLUDED.raw_data,
                last_synced_at = NOW(),
                updated_at = NOW()
            RETURNING id
            `,
            [
                repository,
                run.runId,
                run.workflowId,
                run.name,
                run.runNumber,
                run.displayTitle,
                run.branch,
                run.event,
                run.status || "unknown",
                run.conclusion,
                run.commitSha,
                run.actor,
                run.runUrl,
                run.createdAt,
                run.updatedAt,
                run.startedAt ?? null,
                run.completedAt ?? null,
                JSON.stringify(run)
            ]
        );

        const localRunId = result.rows[0].id;

        // Insert or update individual jobs.
        for (const job of jobs) {
            await client.query(
                `
                INSERT INTO pipeline_jobs (
                    pipeline_run_id,
                    repository,
                    github_job_id,
                    job_name,
                    status,
                    conclusion,
                    started_at,
                    completed_at,
                    steps,
                    raw_data
                )
                VALUES (
                    $1, $2, $3, $4, $5,
                    $6, $7, $8, $9, $10
                )
                ON CONFLICT (repository, github_job_id)
                DO UPDATE SET
                    pipeline_run_id = EXCLUDED.pipeline_run_id,
                    job_name = EXCLUDED.job_name,
                    status = EXCLUDED.status,
                    conclusion = EXCLUDED.conclusion,
                    started_at = EXCLUDED.started_at,
                    completed_at = EXCLUDED.completed_at,
                    steps = EXCLUDED.steps,
                    raw_data = EXCLUDED.raw_data,
                    updated_at = NOW()
                `,
                [
                    localRunId,
                    repository,
                    job.jobId,
                    job.name,
                    job.status || "unknown",
                    job.conclusion,
                    job.startedAt ?? null,
                    job.completedAt ?? null,
                    JSON.stringify(job.steps || []),
                    JSON.stringify(job)
                ]
            );
        }

        await client.query("COMMIT");

        return {
            repository,
            githubRunId: run.runId,
            localRunId,
            status: run.status,
            conclusion: run.conclusion,
            jobsSynced: jobs.length,
            syncedAt: new Date().toISOString()
        };

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};
