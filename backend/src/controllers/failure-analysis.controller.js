import {
    analyzePipelineJobFailure
} from "../services/failure-analysis/failure-analysis.service.js";

import {
    getFailureAnalyses,
    getFailureAnalysisById
} from "../services/failure-analysis/failure-analysis-query.service.js";

export const analyzeJobFailure = async (req, res) => {
    try {
        const pipelineRunId = Number(req.params.pipelineRunId);
        const githubJobId = Number(req.params.githubJobId);

        if (
            !Number.isSafeInteger(pipelineRunId) || pipelineRunId <= 0 ||
            !Number.isSafeInteger(githubJobId) || githubJobId <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pipeline run ID or GitHub job ID."
            });
        }

        const result = await analyzePipelineJobFailure(
            pipelineRunId,
            githubJobId
        );

        return res.status(200).json({
            success: true,
            message: "Failure analysis completed successfully.",
            data: result.analysis,
            logsTruncated: result.logsTruncated
        });
    } catch (error) {
        console.error("Failure analysis error:", error.message);

        return res.status(error.status || 500).json({
            success: false,
            message: error.status
                ? error.message
                : "Failure analysis could not be completed."
        });
    }
};

export const listFailureAnalyses = async (req, res) => {
    try {
        const { repository, severity, status } = req.query;
        const limit = Number(req.query.limit ?? 20);
        const offset = Number(req.query.offset ?? 0);

        const validSeverities = [
            "low", "medium", "high", "critical", "unknown"
        ];

        const validStatuses = [
            "pending", "completed", "failed"
        ];

        if (
            !Number.isSafeInteger(limit) || limit < 1 || limit > 100 ||
            !Number.isSafeInteger(offset) || offset < 0 ||
            (severity && !validSeverities.includes(severity)) ||
            (status && !validStatuses.includes(status))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid filter or pagination parameters."
            });
        }

        const result = await getFailureAnalyses({
            repository,
            severity,
            status,
            limit,
            offset
        });

        return res.status(200).json({
            success: true,
            data: result.analyses,
            pagination: {
                total: result.total,
                limit,
                offset
            }
        });
    } catch (error) {
        console.error("Failure analysis listing error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve failure analyses."
        });
    }
};

export const getFailureAnalysis = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid analysis ID."
            });
        }

        const analysis = await getFailureAnalysisById(id);

        if (!analysis) {
            return res.status(404).json({
                success: false,
                message: "Failure analysis not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: analysis
        });
    } catch (error) {
        console.error("Failure analysis retrieval error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve failure analysis."
        });
    }
};
