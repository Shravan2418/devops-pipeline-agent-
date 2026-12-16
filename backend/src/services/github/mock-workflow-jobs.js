export const mockWorkflowJobs = {

    // Failed backend workflow - Run 300001
    "300001": [
        {
            jobId: 400001,
            runId: 300001,
            name: "Checkout Repository",
            status: "completed",
            conclusion: "success",
            startedAt: "2026-12-16T09:30:00Z",
            completedAt: "2026-12-16T09:30:15Z",
            steps: [
                {
                    name: "Checkout code",
                    status: "completed",
                    conclusion: "success",
                    number: 1
                }
            ]
        },
        {
            jobId: 400002,
            runId: 300001,
            name: "Build Application",
            status: "completed",
            conclusion: "failure",
            startedAt: "2026-12-16T09:31:00Z",
            completedAt: "2026-12-16T09:32:30Z",
            steps: [
                {
                    name: "Install dependencies",
                    status: "completed",
                    conclusion: "success",
                    number: 1
                },
                {
                    name: "Compile application",
                    status: "completed",
                    conclusion: "failure",
                    number: 2
                }
            ]
        },
        {
            jobId: 400003,
            runId: 300001,
            name: "Run Tests",
            status: "completed",
            conclusion: "skipped",
            startedAt: null,
            completedAt: null,
            steps: []
        }
    ],

    // Successful backend workflow - Run 300002
    "300002": [
        {
            jobId: 400004,
            runId: 300002,
            name: "Build and Test",
            status: "completed",
            conclusion: "success",
            startedAt: "2026-12-15T10:00:00Z",
            completedAt: "2026-12-15T10:04:00Z",
            steps: [
                {
                    name: "Checkout code",
                    status: "completed",
                    conclusion: "success",
                    number: 1
                },
                {
                    name: "Install dependencies",
                    status: "completed",
                    conclusion: "success",
                    number: 2
                },
                {
                    name: "Build application",
                    status: "completed",
                    conclusion: "success",
                    number: 3
                },
                {
                    name: "Run tests",
                    status: "completed",
                    conclusion: "success",
                    number: 4
                }
            ]
        }
    ],

    // Successful frontend workflow - Run 300003
    "300003": [
        {
            jobId: 400005,
            runId: 300003,
            name: "Frontend Build",
            status: "completed",
            conclusion: "success",
            startedAt: "2026-12-16T11:00:00Z",
            completedAt: "2026-12-16T11:03:00Z",
            steps: [
                {
                    name: "Checkout code",
                    status: "completed",
                    conclusion: "success",
                    number: 1
                },
                {
                    name: "Install packages",
                    status: "completed",
                    conclusion: "success",
                    number: 2
                },
                {
                    name: "Build frontend",
                    status: "completed",
                    conclusion: "success",
                    number: 3
                }
            ]
        }
    ],

    // Running security workflow - Run 300004
    "300004": [
        {
            jobId: 400006,
            runId: 300004,
            name: "Security Scan",
            status: "in_progress",
            conclusion: null,
            startedAt: "2026-12-16T12:00:00Z",
            completedAt: null,
            steps: [
                {
                    name: "Checkout code",
                    status: "completed",
                    conclusion: "success",
                    number: 1
                },
                {
                    name: "Dependency scan",
                    status: "in_progress",
                    conclusion: null,
                    number: 2
                }
            ]
        }
    ]
};
