import { mockRepositories } from "./mock-github-data.js";

/**
 * Retrieve repositories from Mock or Live GitHub.
 */
export const getAuthenticatedUserRepositories = async () => {
    // Development mode: use mock data
    if (process.env.MOCK_GITHUB === "true") {
        console.log("Using Mock GitHub Repository Data");

        return mockRepositories;
    }

    // Production mode: connect to GitHub
    try {
        const { octokit } = await import("../../config/octokit.js");

        const repositories = await octokit.paginate(
            octokit.rest.repos.listForAuthenticatedUser,
            {
                visibility: "all",
                affiliation: "owner,collaborator,organization_member",
                sort: "updated",
                direction: "desc",
                per_page: 100
            }
        );

        return repositories.map((repo) => ({
            githubRepoId: repo.id,
            name: repo.name,
            fullName: repo.full_name,
            description: repo.description,
            owner: repo.owner.login,
            private: repo.private,
            htmlUrl: repo.html_url,
            defaultBranch: repo.default_branch,
            language: repo.language,
            updatedAt: repo.updated_at,
            pushedAt: repo.pushed_at,
            visibility: repo.visibility
        }));

    } catch (error) {
        console.error(
            "GitHub repository retrieval failed:",
            error.status ?? "Unknown status"
        );

        throw error;
    }
};