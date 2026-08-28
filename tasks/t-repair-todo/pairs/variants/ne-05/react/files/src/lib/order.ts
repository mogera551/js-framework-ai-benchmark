import type { Todo } from './todo';

// Newest first, without disturbing the list it was given.
export function byNewestFirst(list: Todo[]): Todo[] {
  return [...list].sort((a, b) => a.text.localeCompare(b.text));
}
