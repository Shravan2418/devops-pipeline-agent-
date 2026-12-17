import { mockWorkflowJobs } from "./mock-workflow-jobs.js";

/**
 * Retrieve jobs and their steps for a workflow run.
 */
export const getWorkflowJobs = async (owner, repo, runId) => {

    if (!owner || !repo || !runId) {
        throw new Error(
            "Repository owner, name and workflow run ID are required."
        );
    }

    // Development mode: use mock job data
    if (process.env.MOCK_GITHUB === "true") {
        console.log(
            `Using mock jobs for ${owner}/${repo}, run ${runId}`
        );

        return mockWorkflowJobs[String(runId)] || [];
    }

    // Live GitHub API mode
    try {
        const { octokit } = await import("../../config/octokit.js");

        const jobs = await octokit.paginate(
            octokit.rest.actions.listJobsForWorkflowRun,
            {
                owner,
                repo,
                run_id: Number(runId),
                filter: "latest",
                per_page: 100
            }
        );

        return jobs.map((job) => ({
            jobId: job.id,
            runId: Number(runId),
            name: job.name,
            status: job.status,
            conclusion: job.conclusion,
            startedAt: job.started_at,
            completedAt: job.completed_at,
            steps: (job.steps || []).map((step) => ({
                name: step.name,
                status: step.status,
                conclusion: step.conclusion,
                number: step.number,
                startedAt: step.started_at,
                completedAt: step.completed_at
            }))
        }));

    } catch (error) {
        console.error(
            "Workflow job retrieval failed:",
            error.status ?? "Unknown status"
        );

        throw error;
    }
};
