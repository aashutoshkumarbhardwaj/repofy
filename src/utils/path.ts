import path from "path";

export function normalizePath(targetPath: string): string {
  return targetPath.split(path.sep).join(path.posix.sep);
}
