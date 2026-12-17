import {
    existsSync,
    readdirSync
} from "node:fs";

import {
    join,
    relative
} from "node:path";

import {
    spawnSync
} from "node:child_process";

const sourceDirectory = join(process.cwd(), "src");

if (!existsSync(sourceDirectory)) {
    console.error("Source directory not found:", sourceDirectory);
    process.exit(1);
}

const files = [];

const collectJavaScriptFiles = (directory) => {
    for (const entry of readdirSync(directory, {
        withFileTypes: true
    })) {
        const fullPath = join(directory, entry.name);

        if (entry.isDirectory()) {
            collectJavaScriptFiles(fullPath);
        } else if (/\.(js|mjs|cjs)$/.test(entry.name)) {
            files.push(fullPath);
        }
    }
};

collectJavaScriptFiles(sourceDirectory);

if (files.length === 0) {
    console.error("No JavaScript files found.");
    process.exit(1);
}

let failed = false;

for (const file of files) {
    console.log("Checking:", relative(process.cwd(), file));

    const result = spawnSync(
        process.execPath,
        ["--check", file],
        { stdio: "inherit" }
    );

    if (result.error || result.status !== 0) {
        failed = true;
    }
}

if (failed) {
    console.error("\nSyntax validation failed.");
    process.exit(1);
}

console.log(`\nSyntax validation passed for ${files.length} files.`);