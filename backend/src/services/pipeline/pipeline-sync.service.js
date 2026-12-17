import { pool } from "../../config/database.js";

import {
    getRepositoryWorkflows
} from "../github/workflow.service.js";

import {
    getWorkflowRuns
} from "../github/workflow-run.service.js";

import {
    getWorkflowJobs
} from "../github/workflow-job.service.js";

const MAX_RUNS_PER_WORKFLOW = 20;

/**
 * Synchronize GitHub workflow runs and jobs
 * with PostgreSQL.
 */
export const syncRepositoryPipelines = async (owner, repo) => {

    if (!owner || !repo) {
        throw new Error(
            "Repository owner and name are required."
        );
    }

    const repository = `${owner}/${repo}`;

    const workflows = await getRepositoryWorkflows(
        owner,
        repo
    );

    let syncedRuns = 0;
    let syncedJobs = 0;

    for (const workflow of workflows) {

        const runs = await getWorkflowRuns(
            owner,
            repo,
            workflow.workflowId
        );

        for (const run of runs.slice(0, MAX_RUNS_PER_WORKFLOW)) {

            // Save workflow run.
            const result = await pool.query(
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
                    started_at = EXCLUDED.started_at,
                    completed_at = EXCLUDED.completed_at,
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

            syncedRuns++;

            // Retrieve jobs for this workflow run.
            const jobs = await getWorkflowJobs(
                owner,
                repo,
                run.runId
            );

            for (const job of jobs) {

                await pool.query(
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

                syncedJobs++;
            }
        }
    }

    return {
        repository,
        workflowsFound: workflows.length,
        runsSynced: syncedRuns,
        jobsSynced: syncedJobs,
        syncedAt: new Date().toISOString()
    };
};