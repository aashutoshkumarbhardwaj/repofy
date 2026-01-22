import { readdir } from "fs/promises";
import path from "path";
import { DEFAULT_IGNORED_FOLDERS } from "../constants/ignore";
import { shouldIgnore } from "../utils/ignore";
import { normalizePath } from "../utils/path";
import type { FolderNode } from "../types/analysis";

const DEFAULT_IGNORED = new Set(DEFAULT_IGNORED_FOLDERS);

type DirectoryEntry = {
  name: string;
  isDirectory: boolean;
};

type Dirent = {
  name: string;
  isDirectory(): boolean;
};

function sortEntries(a: DirectoryEntry, b: DirectoryEntry): number {
  if (a.isDirectory !== b.isDirectory) {
    return a.isDirectory ? -1 : 1;
  }

  return a.name.localeCompare(b.name);
}

function toRelativePath(rootPath: string, targetPath: string): string {
  const relative = path.relative(rootPath, targetPath);
  return normalizePath(relative.length === 0 ? "." : relative);
}

async function readTree(
  rootPath: string,
  directoryPath: string,
  ignored: Set<string>
): Promise<FolderNode> {
  let entries: Dirent[] = [];
  try {
    entries = (await readdir(directoryPath, {
      withFileTypes: true,
    })) as Dirent[];
  } catch {
    return {
      name: path.basename(directoryPath),
      path: toRelativePath(rootPath, directoryPath),
    };
  }
  const filteredEntries: DirectoryEntry[] = entries
    .filter((entry: Dirent) => !shouldIgnore(entry.name, ignored))
    .map((entry: Dirent) => ({
      name: entry.name,
      isDirectory: entry.isDirectory(),
    }))
    .sort(sortEntries);

  const children: FolderNode[] = [];

  for (const entry of filteredEntries) {
    const entryPath = path.join(directoryPath, entry.name);
    const child: FolderNode = {
      name: entry.name,
      path: toRelativePath(rootPath, entryPath),
    };

    if (entry.isDirectory) {
      const subtree = await readTree(rootPath, entryPath, ignored);
      child.children = subtree.children;
    }

    children.push(child);
  }

  return {
    name: path.basename(directoryPath),
    path: toRelativePath(rootPath, directoryPath),
    children: children.length > 0 ? children : undefined,
  };
}

export async function readFolderTree(
  rootPath: string,
  ignored: Set<string> = DEFAULT_IGNORED
): Promise<FolderNode> {
  return readTree(rootPath, rootPath, ignored);
}
