import path from "path";
import { pathExists } from "../utils/fs";
import type { RepoConfigs } from "../types/analysis";

const DEFAULT_ENTRY_FILES = [
  "src/index.ts",
  "src/index.tsx",
  "src/main.ts",
  "src/main.tsx",
  "index.js",
  "index.ts",
];

export async function findEntryPoints(
  rootPath: string,
  configs: RepoConfigs
): Promise<string[]> {
  const entryPoints = new Set<string>();
  const packageJson = configs.packageJson as Record<string, unknown> | undefined;

  if (packageJson?.main && typeof packageJson.main === "string") {
    entryPoints.add(packageJson.main);
  }

  if (packageJson?.module && typeof packageJson.module === "string") {
    entryPoints.add(packageJson.module);
  }

  if (packageJson?.bin && typeof packageJson.bin === "string") {
    entryPoints.add(packageJson.bin);
  }

  if (packageJson?.bin && typeof packageJson.bin === "object") {
    const binEntries = Object.values(
      packageJson.bin as Record<string, unknown>
    );
    for (const entry of binEntries) {
      if (typeof entry === "string") {
        entryPoints.add(entry);
      }
    }
  }

  for (const entry of DEFAULT_ENTRY_FILES) {
    const absolutePath = path.join(rootPath, entry);
    if (await pathExists(absolutePath)) {
      entryPoints.add(entry);
    }
  }

  return Array.from(entryPoints).sort();
}
