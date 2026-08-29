// A second copy of the store, kept for the day the first one is lost. Nothing
// writes to it yet, so nothing reads out of it either.
//
// It exports the same two names as src/lib/store.ts on purpose: a backup that
// answered to a different vocabulary would not be a backup.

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
