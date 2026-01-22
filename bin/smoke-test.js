#!/usr/bin/env node

/* eslint-disable @typescript-eslint/no-var-requires */
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const fs = require("node:fs");

function run(command, args) {
  const result = spawnSync(command, args, { stdio: "inherit" });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function main() {
  const repoPath = process.argv[2] ?? process.cwd();
  const distEntry = path.join(__dirname, "..", "dist", "index.js");

  if (!fs.existsSync(distEntry)) {
    console.error("dist/index.js not found. Run: npm run build");
    process.exit(1);
  }

  console.log("Smoke test: Markdown output");
  run("node", [distEntry, repoPath, "--md"]);

  console.log("Smoke test: JSON output");
  run("node", [distEntry, repoPath, "--json"]);
}

main();
