import { mockJobLogs } from "./mock-job-logs.js";

/**
 * Retrieve logs for a specific GitHub Actions job.
 */
export const getWorkflowJobLogs = async (owner, repo, jobId) => {

    if (!owner || !repo || !jobId) {
        throw new Error(
            "Repository owner, name and job ID are required."
        );
    }

    // Development mode: retrieve mock logs
    if (process.env.MOCK_GITHUB === "true") {
        console.log(
            `Using mock logs for ${owner}/${repo}, job ${jobId}`
        );

        const logs = mockJobLogs[String(jobId)];

        if (!logs) {
            const error = new Error("Job logs not found.");
            error.status = 404;
            throw error;
        }

        return logs;
    }

    // Live GitHub API mode
    try {
        const { octokit } = await import("../../config/octokit.js");

        // Retrieve job information
        const { data: job } =
            await octokit.rest.actions.getJobForWorkflowRun({
                owner,
                repo,
                job_id: Number(jobId)
            });

        // Request the temporary log download URL
        const response =
            await octokit.rest.actions.downloadJobLogsForWorkflowRun({
                owner,
                repo,
                job_id: Number(jobId),
                request: {
                    redirect: "manual"
                }
            });

        const downloadUrl = response.headers.location;

        if (!downloadUrl) {
            throw new Error(
                "GitHub did not provide a job log download URL."
            );
        }

        // Only accept HTTPS download URLs
        const parsedUrl = new URL(downloadUrl);

        if (parsedUrl.protocol !== "https:") {
            throw new Error("Invalid job log download URL.");
        }

        // Download logs immediately because the URL expires
        const logResponse = await fetch(downloadUrl, {
            signal: AbortSignal.timeout(20000)
        });

        if (!logResponse.ok) {
            throw new Error(
                `Log download failed with HTTP ${logResponse.status}.`
            );
        }

        const logText = await logResponse.text();

        return {
            jobId: job.id,
            runId: job.run_id,
            jobName: job.name,
            conclusion: job.conclusion,
            logText
        };

    } catch (error) {
        console.error(
            "Workflow log retrieval failed:",
            error.status ?? "Unknown status"
        );

        throw error;
    }
};
