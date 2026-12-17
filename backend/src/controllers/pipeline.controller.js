import {
    syncRepositoryPipelines
} from "../services/pipeline/pipeline-sync.service.js";

import {
    getPipelineRuns,
    getPipelineStats,
    getPipelineRunDetails,
    getPipelineRunJobs
} from "../services/pipeline/pipeline-query.service.js";

export const syncPipelines = async (req, res) => {
    try {
        const { owner, repo } = req.params;

        const result = await syncRepositoryPipelines(owner, repo);

        return res.status(200).json({
            success: true,
            message: "Pipeline synchronization completed.",
            data: result
        });
    } catch (error) {
        console.error("Pipeline sync error:", error.message);

        return res.status(error.status || 500).json({
            success: false,
            message: "Pipeline synchronization failed."
        });
    }
};

export const listPipelineRuns = async (req, res) => {
    try {
        const { repository, status, branch } = req.query;

        const limit = Number(req.query.limit ?? 20);
        const offset = Number(req.query.offset ?? 0);

        if (
            !Number.isSafeInteger(limit) ||
            limit < 1 ||
            limit > 100 ||
            !Number.isSafeInteger(offset) ||
            offset < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters."
            });
        }

        const result = await getPipelineRuns({
            repository,
            status,
            branch,
            limit,
            offset
        });

        return res.status(200).json({
            success: true,
            data: result.runs,
            pagination: {
                total: result.total,
                limit,
                offset
            }
        });
    } catch (error) {
        console.error("Pipeline listing error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve pipelines."
        });
    }
};

export const pipelineStatistics = async (req, res) => {
    try {
        const { repository } = req.query;

        const stats = await getPipelineStats(repository);

        return res.status(200).json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error("Pipeline statistics error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve pipeline statistics."
        });
    }
};

export const pipelineDetails = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid pipeline ID."
            });
        }

        const run = await getPipelineRunDetails(id);

        if (!run) {
            return res.status(404).json({
                success: false,
                message: "Pipeline run not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: run
        });
    } catch (error) {
        console.error("Pipeline details error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve pipeline details."
        });
    }
};

export const pipelineJobs = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid pipeline ID."
            });
        }

        const run = await getPipelineRunDetails(id);

        if (!run) {
            return res.status(404).json({
                success: false,
                message: "Pipeline run not found."
            });
        }

        const jobs = await getPipelineRunJobs(id);

        return res.status(200).json({
            success: true,
            pipelineId: id,
            count: jobs.length,
            data: jobs
        });
    } catch (error) {
        console.error("Pipeline jobs error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve pipeline jobs."
        });
    }
};
