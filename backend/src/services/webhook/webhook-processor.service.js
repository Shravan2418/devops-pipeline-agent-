import {
    getWorkflowJobs
} from "../github/workflow-job.service.js";

import {
    syncPipelineRunFromWebhook
} from "../pipeline/pipeline-webhook-sync.service.js";

import {
    analyzePipelineJobFailure
} from "../failure-analysis/failure-analysis.service.js";

const FAILURE_CONCLUSIONS = new Set([
    "failure",
    "timed_out",
    "startup_failure",
    "action_required"
]);

const MAX_FAILED_JOBS = 10;

const parseRepository = (repository) => {
    const parts = repository?.split("/");

    if (!parts || parts.length !== 2 || !parts[0] || !parts[1]) {
        throw new Error("Invalid repository format.");
    }

    return {
        owner: parts[0],
        repo: parts[1]
    };
};

const isCompletedEvent = (event) => (
    event.action === "completed" ||
    event.eventData?.status === "completed"
);

export const processGithubWebhookEvent = async (event) => {
    if (!event?.id || !event?.eventName || !event?.repository) {
        throw new Error("Invalid webhook event supplied to processor.");
    }

    const { owner, repo } = parseRepository(event.repository);
    const eventData = event.eventData || {};

    if (!isCompletedEvent(event)) {
        return {
            eventId: event.id,
            eventName: event.eventName,
            ignored: true,
            failureDetected: false,
            reason: "Workflow or job has not completed."
        };
    }

    if (event.eventName === "workflow_run") {
        const runId = eventData.runId;

        if (!runId) {
            throw new Error("Workflow run ID is missing.");
        }

        const pipelineSync = await syncPipelineRunFromWebhook(
            owner,
            repo,
            runId
        );

        const conclusion = eventData.conclusion;

        if (!FAILURE_CONCLUSIONS.has(conclusion)) {
            return {
                eventId: event.id,
                eventName: event.eventName,
                repository: event.repository,
                runId,
                conclusion,
                failureDetected: false,
                pipelineSync,
                analyses: []
            };
        }

        const jobs = await getWorkflowJobs(owner, repo, runId);

        const failedJobs = jobs.filter(job =>
            FAILURE_CONCLUSIONS.has(job.conclusion)
        );

        const analyses = [];

        for (const job of failedJobs.slice(0, MAX_FAILED_JOBS)) {
            const result = await analyzePipelineJobFailure(
                pipelineSync.localRunId,
                Number(job.jobId),
                { skipIfCompleted: true }
            );

            analyses.push({
                jobId: job.jobId,
                jobName: job.name,
                conclusion: job.conclusion,
                analysis: result.analysis,
                skipped: result.skipped || false
            });
        }

        return {
            eventId: event.id,
            eventName: event.eventName,
            repository: event.repository,
            runId,
            conclusion,
            failureDetected: true,
            pipelineSync,
            totalJobCount: jobs.length,
            failedJobCount: failedJobs.length,
            analysesCompleted: analyses.length,
            analyses
        };
    }

    if (event.eventName === "workflow_job") {
        const jobId = eventData.jobId;
        const runId = eventData.runId;
        const conclusion = eventData.conclusion;

        if (!jobId || !runId) {
            throw new Error("Workflow job ID or run ID is missing.");
        }

        const pipelineSync = await syncPipelineRunFromWebhook(
            owner,
            repo,
            runId
        );

        if (!FAILURE_CONCLUSIONS.has(conclusion)) {
            return {
                eventId: event.id,
                eventName: event.eventName,
                repository: event.repository,
                runId,
                jobId,
                conclusion,
                failureDetected: false,
                pipelineSync
            };
        }

        const result = await analyzePipelineJobFailure(
            pipelineSync.localRunId,
            Number(jobId),
            { skipIfCompleted: true }
        );

        return {
            eventId: event.id,
            eventName: event.eventName,
            repository: event.repository,
            runId,
            jobId,
            pipelineSync,
            failureDetected: true,
            analysis: result.analysis,
            analysisSkipped: result.skipped || false
        };
    }

    throw new Error(`Unsupported GitHub event: ${event.eventName}`);
};
