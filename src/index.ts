import path from "path";
import { parseArgs } from "./cli/args";
import { readFolderTree } from "./analyze/tree";
import { analyzeConfig } from "./analyze/config";
import { detectTechStack } from "./analyze/techStack";
import { findEntryPoints } from "./analyze/entryPoints";
import { renderMarkdown } from "./output/markdown";
import { renderJson } from "./output/json";
import type { RepoAnalysis } from "./types/analysis";
import { setLogLevel, logInfo } from "./utils/logger";
import { pathExists, isDirectory, readJsonFile } from "./utils/fs";
import { red, yellow, supportsColor } from "./utils/color";

export async function analyzeRepository(rootPath: string): Promise<RepoAnalysis> {
  const absoluteRoot = path.resolve(rootPath);
  const repoName = path.basename(absoluteRoot);
  const [structure, configs] = await Promise.all([
    readFolderTree(absoluteRoot),
    analyzeConfig(absoluteRoot),
  ]);
  const [techStack, entryPoints] = await Promise.all([
    detectTechStack(configs),
    findEntryPoints(absoluteRoot, configs),
  ]);

  return {
    name: repoName,
    root: absoluteRoot,
    structure,
    techStack,
    entryPoints,
    configs,
  };
}

export async function runCli(): Promise<void> {
  const args = parseArgs(process.argv);
  const useColor = supportsColor(process.stderr);
  const formatError = (message: string): string =>
    useColor ? red(message) : message;
  const formatWarning = (message: string): string =>
    useColor ? yellow(message) : message;

  if (args.version) {
    const packageJsonPath = path.resolve(__dirname, "..", "package.json");
    const packageJson = await readJsonFile<{ version?: string }>(
      packageJsonPath
    );
    const version = packageJson?.version ?? "0.0.0";
    process.stdout.write(`${version}\n`);
    return;
  }

  let config:
    | {
        output?: "markdown" | "json";
        verbose?: boolean;
        quiet?: boolean;
      }
    | undefined;

  if (args.configPath) {
    const configPath = path.resolve(args.configPath);
    const loadedConfig = await readJsonFile<{
      output?: "markdown" | "json";
      verbose?: boolean;
      quiet?: boolean;
    }>(configPath);

    if (!loadedConfig) {
      process.stderr.write(
        formatError(`Config file is missing or invalid: ${configPath}\n`)
      );
      process.exit(1);
    }

    config = loadedConfig;
  }

  const output = args.outputFlag
    ? args.output
    : config?.output ?? args.output;
  const verbose = args.verboseFlag
    ? args.verbose
    : config?.verbose ?? args.verbose;
  let quiet = args.quietFlag ? args.quiet : config?.quiet ?? args.quiet;

  if (verbose && quiet) {
    process.stderr.write(
      formatWarning(
        "Both quiet and verbose were set. Defaulting to verbose.\n"
      )
    );
    quiet = false;
  }

  setLogLevel(verbose ? "debug" : quiet ? "silent" : "info");

  if (args.isRemote) {
    process.stderr.write(
      formatError(
        "Remote GitHub URLs are not supported in v0.1. Please provide a local path.\n"
      )
    );
    process.exit(1);
  }

  if (output !== "json") {
    logInfo(`Analyzing ${args.repoPath}`);
  }

  try {
    const absolutePath = path.resolve(args.repoPath);
    if (!(await pathExists(absolutePath))) {
      process.stderr.write(
        formatError(`Path does not exist: ${absolutePath}\n`)
      );
      process.exit(1);
    }

    if (!(await isDirectory(absolutePath))) {
      process.stderr.write(
        formatError(`Path is not a directory: ${absolutePath}\n`)
      );
      process.exit(1);
    }

    const analysis = await analyzeRepository(args.repoPath);

    if (output === "json") {
      const jsonOutput = renderJson(analysis);
      process.stdout.write(`${JSON.stringify(jsonOutput, null, 2)}\n`);
      return;
    }

    const markdownOutput = renderMarkdown(analysis);
    process.stdout.write(`${markdownOutput.markdown}\n`);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error occurred.";
    process.stderr.write(
      formatError(`Failed to analyze repository: ${message}\n`)
    );
    process.exit(1);
  }
}

if (require.main === module) {
  runCli();
}
