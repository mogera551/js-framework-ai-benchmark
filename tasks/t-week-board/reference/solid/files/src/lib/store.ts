// Where the page keeps what outlasts it. It holds one string.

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
