#!/usr/bin/env node

/* eslint-disable @typescript-eslint/no-var-requires */
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

function run(distEntry, args) {
  return spawnSync("node", [distEntry, ...args], {
    encoding: "utf-8",
  });
}

function assert(condition, message) {
  if (!condition) {
    console.error(`Assertion failed: ${message}`);
    process.exit(1);
  }
}

function main() {
  const distEntry = path.join(__dirname, "..", "dist", "index.js");
  if (!fs.existsSync(distEntry)) {
    console.error("dist/index.js not found. Run: npm run build");
    process.exit(1);
  }

  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "repofy-test-"));
  const emptyRepo = path.join(tempRoot, "empty");
  const minimalRepo = path.join(tempRoot, "minimal");
  const fileRepo = path.join(tempRoot, "file.txt");
  fs.mkdirSync(emptyRepo);
  fs.mkdirSync(minimalRepo);
  fs.writeFileSync(fileRepo, "not a directory", "utf-8");

  fs.writeFileSync(
    path.join(minimalRepo, "package.json"),
    JSON.stringify({ name: "minimal", version: "0.0.0" }),
    "utf-8"
  );

  const emptyResult = run(distEntry, [emptyRepo, "--md"]);
  assert(emptyResult.status === 0, "empty repo should exit 0");
  assert(
    emptyResult.stdout.includes("# Repository Explanation"),
    "empty repo should render markdown"
  );

  const minimalResult = run(distEntry, [minimalRepo, "--json"]);
  assert(minimalResult.status === 0, "minimal repo should exit 0");
  let parsed;
  try {
    parsed = JSON.parse(minimalResult.stdout);
  } catch {
    assert(false, "json output should parse");
  }
  assert(parsed?.name === "minimal", "json output should include repo name");

  const missingResult = run(distEntry, [path.join(tempRoot, "missing")]);
  assert(missingResult.status !== 0, "missing path should exit non-zero");
  assert(
    missingResult.stderr.includes("Path does not exist"),
    "missing path should produce friendly error"
  );

  const fileResult = run(distEntry, [fileRepo]);
  assert(fileResult.status !== 0, "file path should exit non-zero");
  assert(
    fileResult.stderr.includes("Path is not a directory"),
    "file path should produce friendly error"
  );

  const remoteResult = run(distEntry, ["https://github.com/user/repo"]);
  assert(remoteResult.status !== 0, "remote url should exit non-zero");
  assert(
    remoteResult.stderr.includes("Remote GitHub URLs are not supported"),
    "remote url should produce friendly error"
  );

  const configPath = path.join(tempRoot, ".repofyrc.json");
  fs.writeFileSync(
    configPath,
    JSON.stringify({ output: "json", quiet: true }),
    "utf-8"
  );
  const configResult = run(distEntry, [
    minimalRepo,
    "--config",
    configPath,
  ]);
  assert(configResult.status === 0, "config run should exit 0");
  assert(
    configResult.stdout.trim().startsWith("{"),
    "config output should be JSON"
  );
  assert(
    configResult.stderr.trim().length === 0,
    "quiet config should suppress logs"
  );

  fs.rmSync(tempRoot, { recursive: true, force: true });
  console.log("CLI edge tests passed.");
}

main();
