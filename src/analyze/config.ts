import path from "path";
import { readJsonFile, listDir } from "../utils/fs";
import type { RepoConfigs } from "../types/analysis";

export async function analyzeConfig(rootPath: string): Promise<RepoConfigs> {
  const packageJsonPath = path.join(rootPath, "package.json");
  const tsconfigPath = path.join(rootPath, "tsconfig.json");

  const [packageJson, tsconfig, entries] = await Promise.all([
    readJsonFile(packageJsonPath),
    readJsonFile(tsconfigPath),
    listDir(rootPath),
  ]);

  const envFiles = entries.filter((entry) => entry.startsWith(".env"));

  return {
    packageJson,
    tsconfig,
    envFiles,
  };
}
