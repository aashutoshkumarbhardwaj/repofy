import type { RepoAnalysis } from "../types/analysis";

export function buildOverview(analysis: RepoAnalysis): string {
  const tech = analysis.techStack.join(", ");
  const entries =
    analysis.entryPoints.length > 0
      ? analysis.entryPoints.join(", ")
      : "No obvious entry points detected.";

  return [
    "## Overview",
    "",
    `This repository appears to be a ${tech} project.`,
    "",
    `Entry points: ${entries}`,
    "",
  ].join("\n");
}
