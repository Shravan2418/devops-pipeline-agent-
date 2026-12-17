import "dotenv/config";

// Temporarily enable live GitHub mode for this test only.
process.env.MOCK_GITHUB = "false";

const {
    getAuthenticatedUserRepositories
} = await import("./services/github/repository.service.js");

try {
    const repositories = await getAuthenticatedUserRepositories();

    console.log("\n===== LIVE GITHUB REPOSITORIES =====");
    console.log("Total repositories:", repositories.length);

    const results = repositories.map((repo) => ({
        fullName: repo.fullName,
        visibility: repo.visibility,
        defaultBranch: repo.defaultBranch,
        language: repo.language,
        updatedAt: repo.updatedAt
    }));

    console.log(JSON.stringify(results, null, 2));

    const targetRepo = repositories.find(
        repo => repo.fullName.toLowerCase() ===
            "sonalika13/devops-pipeline-agent-"
    );

    if (targetRepo) {
        console.log("\nLIVE REPOSITORY TEST PASSED!");
        console.log("DeploySage repository discovered successfully.");
    } else {
        throw new Error(
            "Target repository was not found in accessible repositories."
        );
    }

} catch (error) {
    console.error("\nLIVE REPOSITORY TEST FAILED!");
    console.error("HTTP Status:", error.status || "Unknown");
    console.error("Error:", error.message);
    process.exitCode = 1;
}