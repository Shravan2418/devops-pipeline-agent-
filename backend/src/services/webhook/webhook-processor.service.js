import {
    getWorkflowJobs
} from "../github/workflow-job.service.js";

import {
    getWorkflowJobLogs
} from "../github/workflow-log.service.js";

const FAILURE_CONCLUSIONS = new Set([
    "failure",
    "timed_out",
    "startup_failure",
    "action_required"
]);

const MAX_LOG_CHARS = 40000;
const MAX_FAILED_JOBS = 10;

/**
 * Validate and extract repository owner and name.
 */
const parseRepository = (repository) => {
    const parts = repository?.split("/");

    if (
        !parts ||
        parts.length !== 2 ||
        !parts[0] ||
        !parts[1]
    ) {
        throw new Error("Invalid repository format.");
    }

    return {
        owner: parts[0],
        repo: parts[1]
    };
};

/**
 * Redact common credentials before saving workflow logs.
 */
const sanitizeLogs = (logText) => {
    let sanitized = String(logText || "");

    sanitized = sanitized
        .replace(
            /\bgithub_pat_[A-Za-z0-9_]+\b/g,
            "[REDACTED_GITHUB_TOKEN]"
        )
        .replace(
            /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/g,
            "[REDACTED_GITHUB_TOKEN]"
        )
        .replace(
            /\bBearer\s+[A-Za-z0-9._~+/=-]+/gi,
            "Bearer [REDACTED]"
        )
        .replace(
            /\b(password|passwd|token|secret|api[_-]?key)(\s*[:=]\s*)(["']?)[^\s"'`,;]+/gi,
            "$1$2[REDACTED]"
        );

    const truncated = sanitized.length > MAX_LOG_CHARS;

    if (truncated) {
        sanitized = sanitized.slice(0, MAX_LOG_CHARS);
    }

    return {
        logText: sanitized,
        truncated
    };
};

/**
 * Check whether a webhook represents a completed event.
 */
const isCompletedEvent = (event) => {
    return (
        event.action === "completed" ||
        event.eventData?.status === "completed"
    );
};

/**
 * Process a GitHub webhook event.
 * This service retrieves workflow details and prepares failure data.
 * AI analysis is intentionally handled by a separate module.
 */
export const processGithubWebhookEvent = async (event) => {
    if (!event?.id || !event?.eventName || !event?.repository) {
        throw new Error("Invalid webhook event supplied to processor.");
    }

    const { owner, repo } = parseRepository(event.repository);

    const eventData = event.eventData || {};

    // Ignore events that do not represent completed workflows or jobs.
    if (!isCompletedEvent(event)) {
        return {
            eventId: event.id,
            eventName: event.eventName,
            ignored: true,
            failureDetected: false,
            reason: "Workflow or job has not completed."
        };
    }

    // Handle workflow_run events.
    if (event.eventName === "workflow_run") {
        const runId = eventData.runId;

        if (!runId) {
            throw new Error("Workflow run ID is missing.");
        }

        const runConclusion = eventData.conclusion;

        // Successful or non-failure conclusions need no failure logs.
        if (!FAILURE_CONCLUSIONS.has(runConclusion)) {
            return {
                eventId: event.id,
                eventName: event.eventName,
                repository: event.repository,
                runId,
                workflowName: eventData.workflowName,
                conclusion: runConclusion,
                ignored: false,
                failureDetected: false,
                failedJobCount: 0,
                failedJobs: [],
                message: "Workflow completed without a failure conclusion."
            };
        }

        const jobs = await getWorkflowJobs(
            owner,
            repo,
            runId
        );

        const failedJobs = jobs.filter((job) =>
            FAILURE_CONCLUSIONS.has(job.conclusion)
        );

        const failedJobsWithLogs = [];

        // Retrieve logs only for failed jobs.
        for (const job of failedJobs.slice(0, MAX_FAILED_JOBS)) {
            const logs = await getWorkflowJobLogs(
                owner,
                repo,
                job.jobId
            );

            const sanitized = sanitizeLogs(logs.logText);

            failedJobsWithLogs.push({
                jobId: job.jobId,
                jobName: job.name,
                conclusion: job.conclusion,
                logText: sanitized.logText,
                logsTruncated: sanitized.truncated
            });
        }

        return {
            eventId: event.id,
            eventName: event.eventName,
            repository: event.repository,
            runId,
            workflowName: eventData.workflowName,
            conclusion: runConclusion,
            ignored: false,
            failureDetected: true,
            totalJobCount: jobs.length,
            failedJobCount: failedJobs.length,
            logsCapturedFor: failedJobsWithLogs.length,
            jobs: jobs.map((job) => ({
                jobId: job.jobId,
                name: job.name,
                status: job.status,
                conclusion: job.conclusion
            })),
            failedJobs: failedJobsWithLogs
        };
    }

    // Handle individual workflow_job events.
    if (event.eventName === "workflow_job") {
        const jobId = eventData.jobId;
        const runId = eventData.runId;
        const conclusion = eventData.conclusion;

        if (!jobId || !runId) {
            throw new Error("Workflow job ID or run ID is missing.");
        }

        if (!FAILURE_CONCLUSIONS.has(conclusion)) {
            return {
                eventId: event.id,
                eventName: event.eventName,
                repository: event.repository,
                runId,
                jobId,
                jobName: eventData.jobName,
                conclusion,
                ignored: false,
                failureDetected: false,
                failedJobs: [],
                message: "Job completed without a failure conclusion."
            };
        }

        const logs = await getWorkflowJobLogs(
            owner,
            repo,
            jobId
        );

        const sanitized = sanitizeLogs(logs.logText);

        return {
            eventId: event.id,
            eventName: event.eventName,
            repository: event.repository,
            runId,
            failureDetected: true,
            failedJobCount: 1,
            failedJobs: [
                {
                    jobId,
                    jobName: eventData.jobName || logs.jobName,
                    conclusion,
                    logText: sanitized.logText,
                    logsTruncated: sanitized.truncated
                }
            ]
        };
    }

    throw new Error(
        `Unsupported webhook event: ${event.eventName}`
    );
};