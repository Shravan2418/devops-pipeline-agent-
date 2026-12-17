import express from "express";

import {
    analyzeJobFailure,
    listFailureAnalyses,
    getFailureAnalysis
} from "../controllers/failure-analysis.controller.js";

const router = express.Router();

router.get("/", listFailureAnalyses);
router.get("/:id", getFailureAnalysis);

router.post(
    "/runs/:pipelineRunId/jobs/:githubJobId/analyze",
    analyzeJobFailure
);

export default router;
