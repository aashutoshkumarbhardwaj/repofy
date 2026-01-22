import type { RepoAnalysis } from "../types/analysis";
import type { JsonOutput } from "../types/output";

export function renderJson(analysis: RepoAnalysis): JsonOutput {
  return analysis;
}
