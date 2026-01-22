export type CliArgs = {
  repoPath: string;
  output: "markdown" | "json";
  verbose: boolean;
  quiet: boolean;
  version: boolean;
  configPath?: string;
  outputFlag: boolean;
  verboseFlag: boolean;
  quietFlag: boolean;
  isRemote: boolean;
};

function printHelp(): void {
  const helpText = [
    "repofy - repository explainer",
    "",
    "Usage:",
    "  repofy [path] [--md|--json] [--verbose|--quiet]",
    "         [--config <path>] [--help] [--version]",
    "",
    "Options:",
    "  --md       Output Markdown (default)",
    "  --json     Output JSON instead of Markdown",
    "  --verbose  Enable debug logging",
    "  --quiet    Suppress all non-error output",
    "  --config   Load configuration from JSON file",
    "  --version  Print version",
    "  -V         Print version",
    "",
    "Examples:",
    "  repofy .",
    "  repofy . --json",
    "  repofy --config .repofyrc.json",
    "  repofy --version",
  ].join("\n");

  console.log(helpText);
}

function isRemoteInput(input: string): boolean {
  if (input.startsWith("http://") || input.startsWith("https://")) {
    return true;
  }

  return input.startsWith("git@");
}

export function parseArgs(argv: string[]): CliArgs {
  const args = argv.slice(2);
  const hasJsonFlag = args.includes("--json");
  const forceMarkdown = args.includes("--md");
  const output = hasJsonFlag ? "json" : "markdown";
  const outputFlag = hasJsonFlag || forceMarkdown;
  const verbose = args.includes("--verbose");
  const quiet = args.includes("--quiet") || args.includes("-q");
  const verboseFlag = verbose;
  const quietFlag = quiet;
  const help = args.includes("--help") || args.includes("-h");
  const version = args.includes("--version") || args.includes("-V");

  if (help) {
    printHelp();
    process.exit(0);
  }

  let configPath: string | undefined;
  let repoPath: string | undefined;

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--config") {
      const candidate = args[index + 1];
      if (!candidate || candidate.startsWith("-")) {
        process.stderr.write("Missing value for --config.\n");
        process.exit(1);
      }
      configPath = candidate;
      index += 1;
      continue;
    }

    if (arg.startsWith("--config=")) {
      const [, value] = arg.split("=", 2);
      if (!value) {
        process.stderr.write("Missing value for --config.\n");
        process.exit(1);
      }
      configPath = value;
      continue;
    }

    if (arg.startsWith("-")) {
      continue;
    }

    if (!repoPath) {
      repoPath = arg;
    }
  }

  const resolvedRepoPath = repoPath ?? process.cwd();
  const isRemote = isRemoteInput(resolvedRepoPath);

  if (forceMarkdown && output === "json") {
    process.stderr.write(
      "Both --md and --json were provided. Defaulting to JSON.\n"
    );
  }

  return {
    repoPath: resolvedRepoPath,
    output: forceMarkdown && output === "json" ? "json" : output,
    verbose,
    quiet,
    version,
    configPath,
    outputFlag,
    verboseFlag,
    quietFlag,
    isRemote,
  };
}
