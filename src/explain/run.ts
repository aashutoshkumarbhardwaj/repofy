import type { RepoAnalysis } from "../types/analysis";

export function buildRunSection(analysis: RepoAnalysis): string {
  const packageJson = analysis.configs.packageJson as
    | Record<string, Record<string, string>>
    | undefined;
  const scripts = packageJson?.scripts ?? {};

  const scriptLines =
    Object.keys(scripts).length > 0
      ? Object.entries(scripts)
          .map(([name, script]) => `- \`${name}\`: ${script}`)
          .join("\n")
      : "- No npm scripts found.";

  return [
    "## How To Run",
    "",
    "Common scripts:",
    scriptLines,
    "",
  ].join("\n");
}
