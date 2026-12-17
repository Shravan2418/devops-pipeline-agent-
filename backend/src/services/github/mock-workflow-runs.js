export const mockWorkflowRuns = {

    // DeploySage Backend CI
    "200001": [
        {
            runId: 300001,
            workflowId: 200001,
            name: "DeploySage Backend CI",
            runNumber: 42,
            displayTitle: "Fix backend API integration",
            branch: "main",
            event: "push",
            status: "completed",
            conclusion: "failure",
            commitSha: "a1b2c3d4e5f6",
            actor: "sonalika13",
            createdAt: "2026-12-16T09:30:00Z",
            updatedAt: "2026-12-16T09:35:00Z",
            runUrl: "https://github.com/sonalika13/devops-pipeline-agent-/actions/runs/300001"
        },
        {
            runId: 300002,
            workflowId: 200001,
            name: "DeploySage Backend CI",
            runNumber: 41,
            displayTitle: "Update backend dependencies",
            branch: "main",
            event: "push",
            status: "completed",
            conclusion: "success",
            commitSha: "f6e5d4c3b2a1",
            actor: "sonalika13",
            createdAt: "2026-12-15T10:00:00Z",
            updatedAt: "2026-12-15T10:04:00Z",
            runUrl: "https://github.com/sonalika13/devops-pipeline-agent-/actions/runs/300002"
        }
    ],

    // DeploySage Frontend CI
    "200002": [
        {
            runId: 300003,
            workflowId: 200002,
            name: "DeploySage Frontend CI",
            runNumber: 28,
            displayTitle: "Update dashboard components",
            branch: "develop",
            event: "push",
            status: "completed",
            conclusion: "success",
            commitSha: "b2c3d4e5f6a1",
            actor: "sonalika13",
            createdAt: "2026-12-16T11:00:00Z",
            updatedAt: "2026-12-16T11:03:00Z",
            runUrl: "https://github.com/sonalika13/devops-pipeline-agent-/actions/runs/300003"
        }
    ],

    // Security Checks
    "200003": [
        {
            runId: 300004,
            workflowId: 200003,
            name: "Security Checks",
            runNumber: 12,
            displayTitle: "Security dependency scan",
            branch: "feature/security",
            event: "pull_request",
            status: "in_progress",
            conclusion: null,
            commitSha: "c3d4e5f6a1b2",
            actor: "sonalika13",
            createdAt: "2026-12-16T12:00:00Z",
            updatedAt: "2026-12-16T12:01:00Z",
            runUrl: "https://github.com/sonalika13/devops-pipeline-agent-/actions/runs/300004"
        }
    ]
};
