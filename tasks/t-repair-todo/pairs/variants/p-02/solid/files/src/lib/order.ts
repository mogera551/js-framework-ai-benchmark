import type { Todo } from './todo';

// Newest first, without disturbing the list it was given.
export function byNewestFirst(rows: Todo[]): Todo[] {
  return [...rows].reverse();
}
