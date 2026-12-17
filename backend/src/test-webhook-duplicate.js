import "dotenv/config";
import { createHmac } from "node:crypto";

const secret = process.env.GITHUB_WEBHOOK_SECRET;

if (!secret) {
    throw new Error("Webhook secret is missing.");
}

const payload = {
    action: "completed",
    repository: {
        id: 100001,
        name: "devops-pipeline-agent-",
        full_name: "sonalika13/devops-pipeline-agent-"
    },
    workflow_run: {
        id: 300001,
        workflow_id: 200001,
        name: "DeploySage Backend CI",
        status: "completed",
        conclusion: "failure"
    }
};

const rawBody = JSON.stringify(payload);

// Same delivery ID for both requests
const deliveryId = "deploysage-duplicate-test-001";

const signature = "sha256=" +
    createHmac("sha256", secret)
        .update(rawBody)
        .digest("hex");

async function sendWebhook() {
    const response = await fetch(
        "http://localhost:5000/api/webhooks/github",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-GitHub-Event": "workflow_run",
                "X-GitHub-Delivery": deliveryId,
                "X-Hub-Signature-256": signature
            },
            body: rawBody
        }
    );

    return {
        status: response.status,
        data: await response.json()
    };
}

console.log("\nFIRST DELIVERY");

const first = await sendWebhook();

console.log("HTTP:", first.status);
console.log(JSON.stringify(first.data, null, 2));

console.log("\nDUPLICATE DELIVERY");

const second = await sendWebhook();

console.log("HTTP:", second.status);
console.log(JSON.stringify(second.data, null, 2));

if (
    first.status === 202 &&
    first.data.queued === true &&
    second.status === 202 &&
    second.data.duplicate === true &&
    second.data.queued === false
) {
    console.log("\nDUPLICATE TEST PASSED!");
} else {
    console.error("\nDUPLICATE TEST FAILED!");
    process.exitCode = 1;
}
