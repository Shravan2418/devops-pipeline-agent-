import "dotenv/config";

import {
    processGithubWebhookEvent
} from "./services/webhook/webhook-processor.service.js";

const testEvent = {
    id: 999,
    eventName: "workflow_run",
    action: "completed",
    repository: "sonalika13/devops-pipeline-agent-",
    eventData: {
        runId: 300001,
        workflowId: 200001,
        workflowName: "DeploySage Backend CI",
        status: "completed",
        conclusion: "failure"
    }
};

try {
    const result = await processGithubWebhookEvent(testEvent);

    console.log("\n===== WEBHOOK PROCESSOR RESULT =====");
    console.log(JSON.stringify(result, null, 2));

    if (
        result.failureDetected === true &&
        result.failedJobCount === 1 &&
        result.failedJobs[0]?.jobId === 400002 &&
        result.failedJobs[0]?.logText.includes(
            "Dependency version conflict detected"
        )
    ) {
        console.log("\nPROCESSOR TEST PASSED!");
    } else {
        throw new Error("Unexpected processor result.");
    }
} catch (error) {
    console.error("\nPROCESSOR TEST FAILED!");
    console.error(error.message);
    process.exitCode = 1;
}