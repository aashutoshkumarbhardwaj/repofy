import type { RepoAnalysis } from "../types/analysis";

export function buildArchitecture(analysis: RepoAnalysis): string {
  const rootName = analysis.name;

  return [
    "## Architecture",
    "",
    `The root folder is \`${rootName}\`.`,
    "Key components are inferred from the folder structure and configuration files.",
    "",
  ].join("\n");
}
