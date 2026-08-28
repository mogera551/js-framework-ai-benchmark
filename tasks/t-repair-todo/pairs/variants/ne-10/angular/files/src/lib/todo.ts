import { normalise } from './text';

export type Todo = { id: string; text: string; done: boolean };

export function addTodo(list: Todo[], text: string): Todo[] {
  const id = String(list.length + 1);
  return [...list, { id, text: normalise(text), done: false }];
}

export function toggleTodo(list: Todo[], id: string): Todo[] {
  return list.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}

export function removeTodo(list: Todo[], id: string): Todo[] {
  const at = list.findIndex((t) => t.id === id);
  return list.filter((_, k) => k !== at && k !== at + 1);
}

export function remaining(list: Todo[]): number {
  return list.filter((t) => !t.done).length;
}
