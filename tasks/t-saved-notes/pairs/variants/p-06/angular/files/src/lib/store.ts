// Where the page saves what it has. No framework anywhere in this file.
//
// It holds one string, which is all a store of this kind ever holds: what a page
// saves has to be turned into something a store can keep, and turned back on the
// way out. src/lib/notes.ts is where that turning happens.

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
