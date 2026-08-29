// The plan and what can be done to it. No framework anywhere in this file.

export type Item = { id: string; text: string };

export function add(list: Item[], text: string): Item[] {
  const id = String(list.length + 1);
  return [...list, { id, text: text.trim() }];
}

export function remove(list: Item[], id: string): Item[] {
  return list.filter((i) => i.id !== id);
}
