import express from "express";

import {
    syncPipelines,
    listPipelineRuns,
    pipelineStatistics,
    pipelineDetails,
    pipelineJobs
} from "../controllers/pipeline.controller.js";

const router = express.Router();

router.get("/stats", pipelineStatistics);
router.get("/", listPipelineRuns);
router.get("/:id/jobs", pipelineJobs);
router.get("/:id", pipelineDetails);

router.post("/:owner/:repo/sync", syncPipelines);

export default router;
