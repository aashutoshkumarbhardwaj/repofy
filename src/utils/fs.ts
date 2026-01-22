import { readFile, access, readdir, stat } from "fs/promises";
import { constants } from "fs";

export async function pathExists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

export async function readJsonFile<T = Record<string, unknown>>(
  targetPath: string
): Promise<T | undefined> {
  if (!(await pathExists(targetPath))) {
    return undefined;
  }

  const contents = await readFile(targetPath, "utf-8");
  try {
    return JSON.parse(contents) as T;
  } catch {
    return undefined;
  }
}

export async function readTextFile(
  targetPath: string
): Promise<string | undefined> {
  if (!(await pathExists(targetPath))) {
    return undefined;
  }

  return readFile(targetPath, "utf-8");
}

export async function listDir(
  targetPath: string
): Promise<string[]> {
  try {
    const entries = await readdir(targetPath);
    return entries;
  } catch {
    return [];
  }
}

export async function isDirectory(targetPath: string): Promise<boolean> {
  try {
    const stats = await stat(targetPath);
    return stats.isDirectory();
  } catch {
    return false;
  }
}
