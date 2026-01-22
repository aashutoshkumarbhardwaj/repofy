type AnsiCode = 31 | 33 | 1;

const RESET = "\x1b[0m";

function wrap(text: string, code: AnsiCode): string {
  return `\x1b[${code}m${text}${RESET}`;
}

export function supportsColor(stream: NodeJS.WriteStream = process.stderr): boolean {
  if (process.env.NO_COLOR) {
    return false;
  }

  if (process.env.FORCE_COLOR === "0") {
    return false;
  }

  return Boolean(stream.isTTY);
}

export function red(text: string): string {
  return wrap(text, 31);
}

export function yellow(text: string): string {
  return wrap(text, 33);
}

export function bold(text: string): string {
  return wrap(text, 1);
}
