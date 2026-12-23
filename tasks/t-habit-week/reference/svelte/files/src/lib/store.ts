// Where the page keeps what outlasts it. No framework anywhere in this file.
//
// It holds one string, which is all a store of this kind ever holds: what a page
// keeps has to be turned into something a store can hold, and turned back on the
// way out. That turning is the page's to do.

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
