import "dotenv/config";

// Enable live mode only for this test.
process.env.MOCK_GITHUB = "false";

const {
    getRepositoryWorkflows
} = await import("./services/github/workflow.service.js");

const owner = "sonalika13";
const repo = "devops-pipeline-agent-";

try {
    const workflows = await getRepositoryWorkflows(owner, repo);

    console.log("\n===== LIVE GITHUB WORKFLOWS =====");
    console.log("Repository:", `${owner}/${repo}`);
    console.log("Total workflows:", workflows.length);

    console.log(JSON.stringify(workflows, null, 2));

    console.log("\nLIVE WORKFLOW TEST PASSED!");
} catch (error) {
    console.error("\nLIVE WORKFLOW TEST FAILED!");
    console.error("HTTP Status:", error.status || "Unknown");
    console.error("Error:", error.message);
    process.exitCode = 1;
}