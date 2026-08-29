// How a list of jobs is turned into one string and back. No framework anywhere
// in this file.
//
// The rows are kept apart by a separator, so any separator IN a job's text has
// to be marked on the way out and unmarked on the way in — every one of them,
// and not merely the first.

import type { Job } from './jobs';

const ROW = String.fromCharCode(10);
const CELL = '|';
const MARK = String.fromCharCode(1);

function out(text: string): string {
  return text.replaceAll(CELL, MARK);
}

function back(text: string): string {
  return text.replaceAll(MARK, CELL);
}

export function serialise(list: Job[]): string {
  return list.map((j) => [j.id, out(j.text), j.done ? '1' : '0'].join(CELL)).join(ROW);
}

/** What was in the store, or null where it is not a list of jobs. */
export function parse(raw: string | null): Job[] | null {
  if (raw === null || raw === '') return [];
  const rows = raw.split(ROW);
  const jobs: Job[] = [];
  for (const row of rows) {
    const cells = row.split(CELL);
    if (cells.length !== 3) return null;
    const [id, text, done] = cells as [string, string, string];
    if (id === '' || (done !== '0' && done !== '1')) return null;
    jobs.push({ id, text: back(text), done: done === '1' });
  }
  return jobs;
}
