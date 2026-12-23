// The jobs on the board, and what a change to them is.
import { DAYS, type Day } from './week';

export interface Job {
  id: string;
  title: string;
  day: Day;
  /** Where the job stands in its day's list: 1 for the first, and no gaps after it. */
  place: number;
  /** Work that is done stays on the day it was done, and a bill names its job's day: only an open job changes day. */
  state: 'open' | 'done' | 'billed';
  /** How many times the job was put on a later day than the one it was on. At three the customer is to be called. */
  late: number;
}

/** What a press did to one job: the fields it changed, as they were and as they are. A press names a job once. */
export interface Change {
  id: string;
  was: Partial<Job>;
  is: Partial<Job>;
}

export const onDay = (jobs: Job[], day: Day): Job[] => jobs.filter((j) => j.day === day).sort((a, b) => a.place - b.place);

/** Every job in the board's order: day by day, and down each day's list. */
export const inOrder = (jobs: Job[]): Job[] => DAYS.flatMap((d) => onDay(jobs, d));

export const matches = (job: Job, find: string): boolean => job.title.toLowerCase().includes(find.trim().toLowerCase());

export const made = (jobs: Job[], changes: Change[]): Job[] =>
  jobs.map((j) => changes.filter((c) => c.id === j.id).reduce((to, c) => ({ ...to, ...c.is }), j));

export const takenBack = (jobs: Job[], changes: Change[]): Job[] =>
  jobs.map((j) => changes.filter((c) => c.id === j.id).reduce((to, c) => ({ ...to, ...c.was }), j));

/**
 * The changes that put each job on the day `to` names for it: after the jobs that day
 * has, in the board's order, with the days they leave closed up. A move to a later day
 * counts once towards the call, however far it goes.
 */
export function moves(jobs: Job[], to: Map<string, Day>): Change[] {
  const next = new Map<string, Partial<Job>>();
  for (const day of DAYS) {
    const stay = onDay(jobs, day).filter((j) => !to.has(j.id));
    const come = inOrder(jobs).filter((j) => to.get(j.id) === day);
    [...stay, ...come].forEach((j, i) => {
      const later = DAYS.indexOf(day) > DAYS.indexOf(j.day);
      next.set(j.id, { day, place: i + 1, late: j.late + (later ? 1 : 0) });
    });
  }
  return jobs
    .map((j) => ({ id: j.id, was: { day: j.day, place: j.place, late: j.late }, is: next.get(j.id)! }))
    .filter((c) => c.was.day !== c.is.day || c.was.place !== c.is.place);
}

export const parse = (raw: string | null): Job[] => (raw === null ? [] : (JSON.parse(raw) as Job[]));
export const serialise = (jobs: Job[]): string => JSON.stringify(jobs);
