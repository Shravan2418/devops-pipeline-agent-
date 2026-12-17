import { octokit } from "./config/octokit.js";

try {
    const { data } = await octokit.rest.users.getAuthenticated();

    console.log("\nGitHub authentication successful!");
    console.log("-------------------------------");

    console.log(JSON.stringify({
        login: data.login,
        id: data.id,
        type: data.type
    }, null, 2));

} catch (error) {
    console.error("\nGitHub authentication failed.");
    console.error("HTTP Status:", error.status ?? "Unknown");
    console.error("Error:", error.message);

    process.exitCode = 1;
}
