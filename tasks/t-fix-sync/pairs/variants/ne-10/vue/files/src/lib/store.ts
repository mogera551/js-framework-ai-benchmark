// Where the page keeps what it has between one session and the next. No
// framework anywhere in this file.

let held: string | null = null;

export function read(): string | null {
  return held;
}

export function write(raw: string): void {
  held = raw;
}

export function clear(): void {
  held = null;
}
