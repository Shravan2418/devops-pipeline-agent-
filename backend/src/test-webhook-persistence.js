import "dotenv/config";
import crypto from "node:crypto";

const deliveryId = "deploysage-duplicate-test-001";
const secret = process.env.GITHUB_WEBHOOK_SECRET;

if (!secret) {
  console.error("GITHUB_WEBHOOK_SECRET is missing from .env");
  process.exit(1);
}

const payload = {
  action: "completed",
  repository: {
    full_name: "sonalika13/devops-pipeline-agent-"
  },
  sender: {
    login: "deploysage-test"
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

const signature =
  "sha256=" +
  crypto.createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

const response = await fetch(
  "http://localhost:5000/api/webhooks/github",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-github-event": "workflow_run",
      "x-github-delivery": deliveryId,
      "x-hub-signature-256": signature
    },
    body: rawBody
  }
);

const result = await response.json();

console.log("HTTP:", response.status);
console.log(JSON.stringify(result, null, 2));

if (
  response.status === 202 &&
  result.duplicate === true &&
  result.queued === false
) {
  console.log("\nPERSISTENCE TEST PASSED!");
} else {
  console.error("\nPERSISTENCE TEST FAILED!");
  process.exit(1);
}