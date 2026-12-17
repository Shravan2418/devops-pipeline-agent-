export const mockJobLogs = {

    // Checkout Repository - Run 300001
    "400001": {
        jobId: 400001,
        runId: 300001,
        jobName: "Checkout Repository",
        conclusion: "success",
        logText: `
[09:30:00] Starting checkout process
[09:30:02] Repository connection established
[09:30:05] Checking out source code
[09:30:10] Source code downloaded successfully
[09:30:15] Job completed successfully
        `.trim()
    },

    // Build Application - Run 300001
    "400002": {
        jobId: 400002,
        runId: 300001,
        jobName: "Build Application",
        conclusion: "failure",
        logText: `
[09:31:00] Starting application build
[09:31:05] Installing dependencies
[09:31:20] Dependencies installation completed
[09:31:25] Starting compilation
[09:31:40] Resolving package dependencies
[09:32:10] ERROR: Dependency version conflict detected
[09:32:15] ERROR: Incompatible package versions found
[09:32:20] Build process terminated
[09:32:30] Job completed with failure
        `.trim()
    },

    // Build and Test - Run 300002
    "400004": {
        jobId: 400004,
        runId: 300002,
        jobName: "Build and Test",
        conclusion: "success",
        logText: `
[10:00:00] Starting build pipeline
[10:00:05] Installing dependencies
[10:01:00] Dependencies installed
[10:01:15] Building application
[10:02:00] Build completed successfully
[10:02:15] Running test suite
[10:03:45] All tests passed
[10:04:00] Job completed successfully
        `.trim()
    },

    // Frontend Build - Run 300003
    "400005": {
        jobId: 400005,
        runId: 300003,
        jobName: "Frontend Build",
        conclusion: "success",
        logText: `
[11:00:00] Starting frontend build
[11:00:10] Installing npm packages
[11:01:00] Dependencies installed
[11:01:20] Running production build
[11:02:40] Build completed successfully
[11:03:00] Job completed successfully
        `.trim()
    }
};
