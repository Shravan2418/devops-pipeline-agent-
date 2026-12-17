const MAX_LOG_CHARS = 40000;

const VALID_SEVERITIES = [
    "low", "medium", "high", "critical", "unknown"
];

export const sanitizeFailureLogs = (rawLogs) => {
    let logText = String(rawLogs || "");

    logText = logText
        .replace(/\bgithub_pat_[A-Za-z0-9_]+\b/g, "[REDACTED]")
        .replace(/\bgh[pousr]_[A-Za-z0-9_]{20,}\b/g, "[REDACTED]")
        .replace(/\bBearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer [REDACTED]")
        .replace(
            /\b(password|passwd|token|secret|api[_-]?key)(\s*[:=]\s*)(["']?)[^\s"'`,;]+/gi,
            "$1$2[REDACTED]"
        );

    const truncated = logText.length > MAX_LOG_CHARS;

    if (truncated) {
        logText = logText.slice(0, MAX_LOG_CHARS);
    }

    return { logText, truncated };
};

const extractEvidence = (logText) => {
    return logText
        .split(/\r?\n/)
        .filter(line =>
            /\b(error|failed|failure|fatal|exception|denied|timeout|conflict|not found)\b/i.test(line)
        )
        .slice(0, 8)
        .map(line => line.trim().slice(0, 300));
};

const buildRuleBasedAnalysis = (logText) => {
    const evidence = extractEvidence(logText);
    const lower = logText.toLowerCase();

    let analysis = {
        failureCategory: "unknown",
        severity: "medium",
        summary: "The pipeline job failed. The available logs need further investigation.",
        rootCause: "No recognized failure pattern was found in the available logs.",
        recommendedFixes: [
            "Review the failed job logs.",
            "Check the workflow configuration and recent code changes."
        ],
        confidenceScore: 40
    };

    if (
        /deploysage controlled failure test|intentional test error|simulated dependency conflict/i.test(lower)
    ) {
        analysis = {
            failureCategory: "simulated_failure",
            severity: "low",
            summary: "A controlled failure was deliberately triggered for pipeline testing.",
            rootCause: "The workflow printed an intentional test error and executed exit 1. This does not establish an actual dependency conflict.",
            recommendedFixes: [
                "No application fix is required for this intentional test.",
                "Verify that DeploySage correctly detects and records the simulated failure."
            ],
            confidenceScore: 98
        };
    } else if (
        /eresolve|dependency version conflict|unable to resolve dependency tree|incompatible package versions|peer dep/i.test(lower)
    ) {
        analysis = {
            failureCategory: "dependency_conflict",
            severity: "medium",
            summary: "The build failed because of incompatible dependency versions.",
            rootCause: "The package manager detected conflicting or incompatible dependency requirements.",
            recommendedFixes: [
                "Inspect the dependency conflict reported in the logs.",
                "Align incompatible package versions.",
                "Review peer dependency requirements.",
                "Update the lockfile after resolving the conflict."
            ],
            confidenceScore: 90
        };
    } else if (
        /missing environment variable|environment variable.*not set|secret.*not found|undefined environment/i.test(lower)
    ) {
        analysis = {
            failureCategory: "configuration",
            severity: "high",
            summary: "The job appears to be missing a required configuration value.",
            rootCause: "A required environment variable or secret was not available to the workflow.",
            recommendedFixes: [
                "Identify the missing variable from the logs.",
                "Configure the required secret in the repository or environment settings.",
                "Verify the workflow references the correct variable name."
            ],
            confidenceScore: 85
        };
    } else if (
        /out of memory|heap out of memory|oomkilled|no space left on device/i.test(lower)
    ) {
        analysis = {
            failureCategory: "resource_limit",
            severity: "critical",
            summary: "The job appears to have exhausted an available system resource.",
            rootCause: "The runner may not have had sufficient memory or storage to complete the job.",
            recommendedFixes: [
                "Inspect runner memory and storage usage.",
                "Reduce memory-intensive build or test operations.",
                "Use an appropriately sized runner if necessary."
            ],
            confidenceScore: 90
        };
    } else if (
        /permission denied|access denied|forbidden|eacces|unauthorized/i.test(lower)
    ) {
        analysis = {
            failureCategory: "permission",
            severity: "high",
            summary: "The job encountered a permissions or authorization failure.",
            rootCause: "The workflow may lack permission to access a required resource.",
            recommendedFixes: [
                "Check the permissions required by the failed step.",
                "Verify repository or workflow token permissions.",
                "Review access to the affected resource."
            ],
            confidenceScore: 85
        };
    } else if (
        /econnreset|enotfound|network timeout|connection timed out|temporary failure in name resolution/i.test(lower)
    ) {
        analysis = {
            failureCategory: "network",
            severity: "medium",
            summary: "The job appears to have encountered a network connectivity failure.",
            rootCause: "A required remote service or network resource could not be reached reliably.",
            recommendedFixes: [
                "Check the availability of the remote service.",
                "Verify network and DNS configuration.",
                "Consider retry handling for temporary network failures."
            ],
            confidenceScore: 85
        };
    } else if (
        /test failed|tests failed|assertionerror|test suite failed/i.test(lower)
    ) {
        analysis = {
            failureCategory: "test_failure",
            severity: "medium",
            summary: "One or more automated tests failed.",
            rootCause: "The test suite reported a failed test or assertion.",
            recommendedFixes: [
                "Identify the first failing test.",
                "Inspect its expected and actual results.",
                "Correct the underlying code or update an outdated test."
            ],
            confidenceScore: 85
        };
    } else if (
        /syntaxerror|referenceerror|typeerror|compilation error|module not found|cannot find module/i.test(lower)
    ) {
        analysis = {
            failureCategory: "code_error",
            severity: "high",
            summary: "The job encountered a code, compilation, or module resolution error.",
            rootCause: "The source code or its module references could not be compiled or resolved.",
            recommendedFixes: [
                "Inspect the first compiler or runtime error.",
                "Check the affected file and line number.",
                "Verify imports, module paths, and syntax."
            ],
            confidenceScore: 85
        };
    } else if (
        /\berror\b|\bfatal\b|process completed with exit code [1-9]/i.test(lower)
    ) {
        analysis = {
            failureCategory: "build_failure",
            severity: "medium",
            summary: "The build or workflow step terminated with an error.",
            rootCause: "The logs contain an error or non-zero process exit, but the exact cause is not yet classified.",
            recommendedFixes: [
                "Inspect the earliest error in the job logs.",
                "Check the command that returned a non-zero exit code.",
                "Review recent changes affecting the failed step."
            ],
            confidenceScore: 60
        };
    }

    return {
        ...analysis,
        evidence,
        analysisProvider: "rules",
        analysisModel: "deploysage-rules-v1"
    };
};

const parseModelResponse = (content) => {
    const cleaned = String(content || "")
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "")
        .trim();

    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start === -1 || end <= start) {
        throw new Error("AI returned an invalid JSON response.");
    }

    return JSON.parse(cleaned.slice(start, end + 1));
};

const analyzeWithModel = async (logText) => {
    const baseUrl = process.env.LLM_BASE_URL.replace(/\/+$/, "");
    const model = process.env.LLM_MODEL;
    const apiKey = process.env.LLM_API_KEY;

    const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {})
        },
        body: JSON.stringify({
            model,
            temperature: 0.1,
            messages: [
                {
                    role: "system",
                    content: `You are DeploySage AI, a DevOps failure analysis engine.
Analyze GitHub Actions job logs and return only valid JSON.
Never invent evidence or claim a cause that the logs do not support.
Use these fields:
{
  "failureCategory": "dependency_conflict|configuration|resource_limit|permission|network|test_failure|code_error|build_failure|unknown",
  "severity": "low|medium|high|critical|unknown",
  "summary": "short summary",
  "rootCause": "reason supported by logs",
  "recommendedFixes": ["specific recommendations"],
  "evidence": ["exact relevant log lines"],
  "confidenceScore": 0
}
confidenceScore must be between 0 and 100.`
                },
                {
                    role: "user",
                    content: `Analyze this sanitized GitHub Actions log:\n\n${logText}`
                }
            ]
        }),
        signal: AbortSignal.timeout(60000)
    });

    if (!response.ok) {
        throw new Error(`AI provider returned HTTP ${response.status}.`);
    }

    const result = await response.json();
    const content = result.choices?.[0]?.message?.content;

    if (!content) {
        throw new Error("AI provider returned an empty response.");
    }

    const parsed = parseModelResponse(content);

    const validEvidence = Array.isArray(parsed.evidence)
        ? parsed.evidence
            .filter(item =>
                typeof item === "string" && item.length <= 500 && logText.includes(item)
            )
            .slice(0, 8)
        : [];

    return {
        failureCategory: String(parsed.failureCategory || "unknown").slice(0, 100),
        severity: VALID_SEVERITIES.includes(parsed.severity)
            ? parsed.severity
            : "unknown",
        summary: String(parsed.summary || "Failure analysis completed.").slice(0, 2000),
        rootCause: String(parsed.rootCause || "Cause could not be determined.").slice(0, 5000),
        recommendedFixes: Array.isArray(parsed.recommendedFixes)
            ? parsed.recommendedFixes.filter(item => typeof item === "string").slice(0, 10)
            : [],
        evidence: validEvidence.length ? validEvidence : extractEvidence(logText),
        confidenceScore: Math.max(
            0,
            Math.min(100, Number(parsed.confidenceScore) || 0)
        ),
        analysisProvider: "openai-compatible",
        analysisModel: model
    };
};

export const analyzeFailureLogs = async (rawLogs) => {
    const { logText, truncated } = sanitizeFailureLogs(rawLogs);

    if (!logText.trim()) {
        throw new Error("No log content is available for analysis.");
    }

    let analysis;

    if (process.env.LLM_BASE_URL && process.env.LLM_MODEL) {
        analysis = await analyzeWithModel(logText);
    } else {
        analysis = buildRuleBasedAnalysis(logText);
    }

    return {
        ...analysis,
        sanitizedLogText: logText,
        logsTruncated: truncated
    };
};
