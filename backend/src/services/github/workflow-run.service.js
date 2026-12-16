import { mockWorkflowRuns } from "./mock-workflow-runs.js";

/**
 * Retrieve execution history for a specific workflow.
 */
export const getWorkflowRuns = async (owner, repo, workflowId) => {

    if (!owner || !repo || !workflowId) {
        throw new Error(
            "Repository owner, name and workflow ID are required."
        );
    }

    // Development mode: use mock execution data
    if (process.env.MOCK_GITHUB === "true") {
        console.log(
            `Using mock workflow runs for ${owner}/${repo}, workflow ${workflowId}`
        );

        return mockWorkflowRuns[String(workflowId)] || [];
    }

    // Live GitHub API mode
    try {
        const { octokit } = await import("../../config/octokit.js");

        const runs = await octokit.paginate(
            octokit.rest.actions.listWorkflowRuns,
            {
                owner,
                repo,
                workflow_id: Number(workflowId),
                per_page: 100
            }
        );

        return runs.map((run) => ({
            runId: run.id,
            workflowId: run.workflow_id,
            name: run.name,
            runNumber: run.run_number,
            displayTitle: run.display_title,
            branch: run.head_branch,
            event: run.event,
            status: run.status,
            conclusion: run.conclusion,
            commitSha: run.head_sha,
            actor: run.actor?.login ?? null,
            createdAt: run.created_at,
            updatedAt: run.updated_at,
            runUrl: run.html_url
        }));

    } catch (error) {
        console.error(
            "Workflow run retrieval failed:",
            error.status ?? "Unknown status"
        );

        throw error;
    }
};
