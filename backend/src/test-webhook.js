import "dotenv/config";
import { createHmac, randomUUID } from "node:crypto";

const secret = process.env.GITHUB_WEBHOOK_SECRET;

if (!secret) {
    throw new Error("GITHUB_WEBHOOK_SECRET is missing from .env");
}

const payload = {
    action: "completed",
    repository: {
        id: 100001,
        name: "devops-pipeline-agent-",
        full_name: "sonalika13/devops-pipeline-agent-",
        owner: {
            login: "sonalika13"
        }
    },
    workflow_run: {
        id: 300001,
        workflow_id: 200001,
        name: "DeploySage Backend CI",
        status: "completed",
        conclusion: "failure"
    }
};

// Keep the exact serialized body for signature calculation.
const rawBody = JSON.stringify(payload);

// Generate valid GitHub-style HMAC signature.
const validSignature = "sha256=" +
    createHmac("sha256", secret)
        .update(rawBody)
        .digest("hex");

const deliveryId = randomUUID();

async function testWebhook(signature, testName) {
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

    const result = await response.json();

    console.log(`\n${testName}`);
    console.log("HTTP Status:", response.status);
    console.log(JSON.stringify(result, null, 2));
}

// Test 1: Valid signature
await testWebhook(validSignature, "VALID SIGNATURE TEST");

// Test 2: Invalid signature
await testWebhook(
    "sha256=" + "0".repeat(64),
    "INVALID SIGNATURE TEST"
);
