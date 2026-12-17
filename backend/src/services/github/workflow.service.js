import { mockWorkflows } from "./mock-workflow-data.js";

/**
 * Retrieve GitHub Actions workflows for a repository.
 *
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 */
export const getRepositoryWorkflows = async (owner, repo) => {

    if (!owner || !repo) {
        throw new Error("Repository owner and name are required.");
    }

    // Development mode: use mock workflows
    if (process.env.MOCK_GITHUB === "true") {
        console.log(`Using mock workflows for ${owner}/${repo}`);

        return mockWorkflows[`${owner}/${repo}`] || [];
    }

    // Live GitHub API mode
    try {
        const { octokit } = await import("../../config/octokit.js");

        const workflows = await octokit.paginate(
            octokit.rest.actions.listRepoWorkflows,
            {
                owner,
                repo,
                per_page: 100
            }
        );

        return workflows.map((workflow) => ({
            workflowId: workflow.id,
            name: workflow.name,
            path: workflow.path,
            state: workflow.state,
            htmlUrl: workflow.html_url,
            createdAt: workflow.created_at,
            updatedAt: workflow.updated_at,
            badgeUrl: workflow.badge_url
        }));

    } catch (error) {
        console.error(
            "GitHub workflow retrieval failed:",
            error.status ?? "Unknown status"
        );

        throw error;
    }
};
