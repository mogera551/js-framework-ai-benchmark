// The stock room's service. No framework anywhere in this file, and the page is to use
// it for everything it asks of the stock room.
//
// The stock room takes what it is asked in the order it is asked, one at a time, and
// makes each change or refuses it; a change it refuses changes nothing. Every answer
// comes later, and answers do not always come in the order of the asking: an answer
// says what became of its own question, and nothing of any other.

export type Part = { id: string; name: string; count: number };

let parts: Part[] = [
  { id: 'p1', name: 'Bolts', count: 12 },
  { id: 'p2', name: 'Chains', count: 3 },
  { id: 'p3', name: 'Lamps', count: 5 },
];
let given = 3;

const asked = <T>(work: () => T): Promise<T> => {
  let answer: (resolve: (value: T) => void, reject: (why: unknown) => void) => void;
  try { const value = work(); answer = (resolve) => resolve(value); } catch (why) { answer = (_, reject) => reject(why); }
  return new Promise((resolve, reject) => { setTimeout(() => answer(resolve, reject), 100 + Math.random() * 900); });
};

const known = (id: string): Part => {
  const part = parts.find((p) => p.id === id);
  if (!part) throw new Error(`the stock room has no part ${id}`);
  return part;
};
const changed = (part: Part) => { parts = parts.map((p) => (p.id === part.id ? part : p)); };

/** Every part, in the stock room's order, as it stands when the stock room is asked. Never refused. */
export function list(): Promise<Part[]> {
  return asked(() => parts.map((p) => ({ ...p })));
}

/** Add a part, after the ones there are, with none of it in stock. Answers with the id the stock room gave it. */
export function add(name: string): Promise<string> {
  return asked(() => {
    given += 1;
    parts = [...parts, { id: `p${given}`, name, count: 0 }];
    return `p${given}`;
  });
}

/** Put this many more of a part in stock, or take that many out where the number is below 0. */
export function put(id: string, more: number): Promise<void> {
  return asked(() => {
    const part = known(id);
    if (part.count + more < 0) throw new Error(`the stock room has only ${part.count} of ${part.name}`);
    changed({ ...part, count: part.count + more });
  });
}

/** Give a part another name. */
export function rename(id: string, name: string): Promise<void> {
  return asked(() => changed({ ...known(id), name }));
}

/** Take a part off the list. */
export function remove(id: string): Promise<void> {
  return asked(() => { known(id); parts = parts.filter((p) => p.id !== id); });
}
