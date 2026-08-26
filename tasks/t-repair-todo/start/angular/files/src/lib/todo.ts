import { normalise } from './label';

export type Todo = { id: string; text: string; done: boolean };

export function addTodo(list: Todo[], text: string): Todo[] {
  const id = String(list.length + 1);
  return [...list, { id, text: normalise(text), done: false }];
}

export function toggleTodo(list: Todo[], id: string): Todo[] {
  const found = list.find((t) => t.id === id);
  if (found) found.done = !found.done;
  return list;
}

export function removeTodo(list: Todo[], id: string): Todo[] {
  return list.filter((t) => t.id !== id);
}

export function remaining(list: Todo[]): number {
  return list.filter((t) => !t.done).length;
}
