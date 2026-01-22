export function shouldIgnore(
  entryName: string,
  ignored: Set<string>
): boolean {
  return ignored.has(entryName);
}
