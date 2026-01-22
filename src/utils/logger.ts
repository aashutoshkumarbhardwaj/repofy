type LogLevel = "silent" | "info" | "debug";

let currentLevel: LogLevel = "info";

const levelOrder: Record<LogLevel, number> = {
  silent: 0,
  info: 1,
  debug: 2,
};

function shouldLog(level: LogLevel): boolean {
  return levelOrder[level] <= levelOrder[currentLevel];
}

export function setLogLevel(level: LogLevel): void {
  currentLevel = level;
}

export function logInfo(message: string): void {
  if (shouldLog("info")) {
    console.error(message);
  }
}

export function logDebug(message: string): void {
  if (shouldLog("debug")) {
    console.error(message);
  }
}
