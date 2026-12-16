import "dotenv/config";
import { Octokit } from "@octokit/rest";

// Validate GitHub credentials
const token = process.env.GITHUB_TOKEN;

if (!token) {
    throw new Error(
        "GITHUB_TOKEN is missing. Check your backend/.env file."
    );
}

// Initialize authenticated GitHub client
export const octokit = new Octokit({
    auth: token,
    userAgent: "DeploySage-AI/1.0"
});

console.log("GitHub Octokit client initialized.");
