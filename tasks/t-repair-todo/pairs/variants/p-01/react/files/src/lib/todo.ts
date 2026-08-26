import { normalise } from './text';

export type Todo = { id: string; text: string; done: boolean };

export function addTodo(items: Todo[], text: string): Todo[] {
  const id = String(items.length + 1);
  return [...items, { id, text: normalise(text), done: false }];
}

export function toggleTodo(list: Todo[], id: string): Todo[] {
  return list.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}

export function removeTodo(list: Todo[], id: string): Todo[] {
  return list.filter((t) => t.id !== id);
}

export function remaining(list: Todo[]): number {
  return list.filter((t) => !t.done).length;
}
