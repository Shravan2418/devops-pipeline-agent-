import {
    getAuthenticatedUserRepositories
} from "../services/github/repository.service.js";

import {
    getRepositoryWorkflows
} from "../services/github/workflow.service.js";

import {
    getWorkflowRuns
} from "../services/github/workflow-run.service.js";

import {
    getWorkflowJobs
} from "../services/github/workflow-job.service.js";

import {
    getWorkflowJobLogs
} from "../services/github/workflow-log.service.js";

// 1. Retrieve repositories
export const listRepositories = async (req, res) => {
    try {
        const repositories = await getAuthenticatedUserRepositories();

        return res.status(200).json({
            success: true,
            count: repositories.length,
            data: repositories
        });

    } catch (error) {
        console.error("Repository controller error:", error.message);

        return res.status(error.status || 500).json({
            success: false,
            message: "Unable to retrieve GitHub repositories."
        });
    }
};

// 2. Retrieve repository workflows
export const listRepositoryWorkflows = async (req, res) => {
    try {
        const { owner, repo } = req.params;

        const workflows = await getRepositoryWorkflows(owner, repo);

        return res.status(200).json({
            success: true,
            repository: `${owner}/${repo}`,
            count: workflows.length,
            data: workflows
        });

    } catch (error) {
        console.error("Workflow controller error:", error.message);

        return res.status(error.status || 500).json({
            success: false,
            message: "Unable to retrieve repository workflows."
        });
    }
};

// 3. Retrieve workflow runs
export const listWorkflowRuns = async (req, res) => {
    try {
        const { owner, repo, workflowId } = req.params;
        const id = Number(workflowId);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid workflow ID."
            });
        }

        const runs = await getWorkflowRuns(owner, repo, id);

        return res.status(200).json({
            success: true,
            repository: `${owner}/${repo}`,
            workflowId: id,
            count: runs.length,
            data: runs
        });

    } catch (error) {
        console.error("Workflow run controller error:", error.message);

        return res.status(error.status || 500).json({
            success: false,
            message: "Unable to retrieve workflow runs."
        });
    }
};

// 4. Retrieve workflow jobs
export const listWorkflowJobs = async (req, res) => {
    try {
        const { owner, repo, runId } = req.params;
        const id = Number(runId);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid workflow run ID."
            });
        }

        const jobs = await getWorkflowJobs(owner, repo, id);

        return res.status(200).json({
            success: true,
            repository: `${owner}/${repo}`,
            runId: id,
            count: jobs.length,
            data: jobs
        });

    } catch (error) {
        console.error("Workflow job controller error:", error.message);

        return res.status(error.status || 500).json({
            success: false,
            message: "Unable to retrieve workflow jobs."
        });
    }
};

// 5. Retrieve job logs
export const getJobLogs = async (req, res) => {
    try {
        const { owner, repo, jobId } = req.params;
        const id = Number(jobId);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID."
            });
        }

        const logs = await getWorkflowJobLogs(owner, repo, id);

        return res.status(200).json({
            success: true,
            repository: `${owner}/${repo}`,
            jobId: id,
            data: logs
        });

    } catch (error) {
        console.error("Job log controller error:", error.message);

        return res.status(error.status || 500).json({
            success: false,
            message: error.message || "Unable to retrieve job logs."
        });
    }
};
