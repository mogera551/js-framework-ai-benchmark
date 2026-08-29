import type { Todo } from './todo';

// Newest first, without disturbing the list it was given.
export const byNewestFirst = (list: Todo[]): Todo[] => [...list].reverse();
