import { pool } from "../src/config/database.js";

const repository = "sonalika13/devops-pipeline-agent-";

try {
    const runs = await pool.query(
        `SELECT github_run_id, workflow_name, run_number,
                status, conclusion, branch
         FROM pipeline_runs
         WHERE repository = $1
         ORDER BY github_run_id DESC`,
        [repository]
    );

    const jobs = await pool.query(
        `SELECT github_job_id, job_name, status, conclusion
         FROM pipeline_jobs
         WHERE repository = $1
         ORDER BY github_job_id DESC`,
        [repository]
    );

    console.log("\nPIPELINE RUNS:");
    console.table(runs.rows);

    console.log("\nPIPELINE JOBS:");
    console.table(jobs.rows);

    console.log("\nTOTAL RUNS:", runs.rowCount);
    console.log("TOTAL JOBS:", jobs.rowCount);

} catch (error) {
    console.error("Verification failed:", error.message);
    process.exitCode = 1;
} finally {
    await pool.end();
}
