// Saving and loading, over the store. No framework anywhere in this file.

import { parse, serialise } from './codec';
import { read, write } from './backup';
import type { Job } from './jobs';

export function save(list: Job[]): void {
  write(serialise(list));
}

/** What came back, or null where the store holds something else. */
export function load(): Job[] | null {
  return parse(read());
}
