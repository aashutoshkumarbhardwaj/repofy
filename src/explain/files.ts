import type { RepoAnalysis } from "../types/analysis";

function formatEntryPoints(entryPoints: string[]): string {
  if (entryPoints.length === 0) {
    return "- No obvious entry points detected.";
  }

  return entryPoints.map((entry) => `- ${entry}`).join("\n");
}

export function buildFilesSection(analysis: RepoAnalysis): string {
  return [
    "## Important Files",
    "",
    "Entry points:",
    formatEntryPoints(analysis.entryPoints),
    "",
  ].join("\n");
}
