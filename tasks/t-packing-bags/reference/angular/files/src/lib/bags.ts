// The bags and what goes in them. No framework anywhere in this file.

export type Thing = { id: number; name: string; packed: boolean };
export type Bag = { name: string; things: Thing[] };

let made = 0;

/** The bags with a new one after them, or null where the name is blank or another's. */
export function withBag(bags: Bag[], typed: string): Bag[] | null {
  const name = typed.trim();
  return name === '' || bags.some((b) => b.name === name) ? null : [...bags, { name, things: [] }];
}

const change = (bags: Bag[], name: string, how: (things: Thing[]) => Thing[]): Bag[] =>
  bags.map((b) => (b.name === name ? { ...b, things: how(b.things) } : b));

export const withThing = (bags: Bag[], bag: string, name: string): Bag[] =>
  change(bags, bag, (things) => [...things, { id: ++made, name, packed: false }]);

export const ticked = (bags: Bag[], bag: string, id: number): Bag[] =>
  change(bags, bag, (things) => things.map((t) => (t.id === id ? { ...t, packed: !t.packed } : t)));

export const packed = (things: Thing[]): string => `${things.filter((t) => t.packed).length} of ${things.length} packed`;

export function standing(bags: Bag[]): string {
  const things = bags.flatMap((b) => b.things);
  const left = things.filter((t) => !t.packed).length;
  return things.length === 0 ? 'nothing to pack' : left === 0 ? 'everything is packed' : `${left} still to pack`;
}
