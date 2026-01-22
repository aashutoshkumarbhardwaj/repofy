import type { RepoAnalysis } from "../types/analysis";
import type { MarkdownOutput } from "../types/output";
import { buildOverview } from "../explain/overview";
import { buildArchitecture } from "../explain/architecture";
import { buildFilesSection } from "../explain/files";
import { buildRunSection } from "../explain/run";

export function renderMarkdown(analysis: RepoAnalysis): MarkdownOutput {
  const sections = [
    "# Repository Explanation",
    "",
    buildOverview(analysis),
    buildArchitecture(analysis),
    buildFilesSection(analysis),
    buildRunSection(analysis),
  ];

  return { markdown: sections.join("\n") };
}
