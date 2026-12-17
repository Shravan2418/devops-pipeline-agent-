import express from "express";

import {
    listRepositories,
    listRepositoryWorkflows,
    listWorkflowRuns,
    listWorkflowJobs,
    getJobLogs
} from "../controllers/github.controller.js";

const router = express.Router();

// Repository listing
router.get("/repositories", listRepositories);

// Repository workflows
router.get(
    "/repositories/:owner/:repo/workflows",
    listRepositoryWorkflows
);

// Workflow execution history
router.get(
    "/repositories/:owner/:repo/workflows/:workflowId/runs",
    listWorkflowRuns
);

// Workflow jobs
router.get(
    "/repositories/:owner/:repo/runs/:runId/jobs",
    listWorkflowJobs
);

// Individual job logs
router.get(
    "/repositories/:owner/:repo/jobs/:jobId/logs",
    getJobLogs
);

export default router;
