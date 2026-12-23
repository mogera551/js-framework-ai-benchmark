// What the page shows ahead of the stock room's answers. No framework in this file.
//
// The stock room takes what it is asked in the order it is asked, so everything asked
// has its turn, and a list has in it the changes whose turn came before its own and none
// of the others. The page shows the last list, with every change after it made to it
// again in order; a change that is refused is taken out of the changes, and nothing has
// to be undone.
import * as api from './api';
import type { Part } from './api';

/** A part as the page shows it. Its key is its own from the moment it is shown; its id is known only once the stock room has given it. */
export type Row = Part & { key: string };

interface Change {
  key: string;
  what: string;
  make: (rows: Row[]) => Row[];
  ask: (id: string) => Promise<unknown>;
  adds: boolean;
  /** Its turn among all that was asked, or null while it waits to be asked. */
  turn: number | null;
  answered: boolean;
}

export interface View { rows: Row[]; waiting: number; said: string }

export function stockRoom() {
  let turn = 0;
  let named = 0;
  let base: { turn: number; rows: Row[] } = { turn: 0, rows: [] };
  let lists: { turn: number; parts: Part[] }[] = [];
  let changes: Change[] = [];
  let said = '';
  const ids = new Map<string, string>();
  const hears = new Set<() => void>();
  let view: View = { rows: [], waiting: 0, said: '' };

  const show = () => {
    const after = changes.filter((c) => c.turn === null || c.turn > base.turn);
    view = { rows: after.reduce((rows, c) => c.make(rows), base.rows), waiting: changes.filter((c) => !c.answered).length, said };
    hears.forEach((hear) => hear());
  };

  const keyOf = (id: string) => [...ids].find(([, known]) => known === id)?.[0] ?? id;

  // A list that may hold a part whose id is still on its way waits for that id: until
  // then the page could not tell the part from the one it shows already.
  const takeLists = () => {
    const ready = lists.filter((l) => !changes.some((c) => c.adds && !c.answered && c.turn !== null && c.turn < l.turn));
    for (const l of ready) {
      if (l.turn <= base.turn) continue;
      base = { turn: l.turn, rows: l.parts.map((p) => ({ ...p, key: keyOf(p.id) })) };
      for (const row of base.rows) ids.set(row.key, row.id);
    }
    lists = lists.filter((l) => !ready.includes(l));
    changes = changes.filter((c) => !c.answered || (c.turn ?? 0) > base.turn);
  };

  const ask = (change: Change, id: string) => {
    change.turn = ++turn;
    change.ask(id).then((answer) => {
      change.answered = true;
      if (change.adds) {
        ids.set(change.key, answer as string);
        for (const c of changes) if (c.key === change.key && c.turn === null) ask(c, answer as string);
      }
    }, () => {
      said = `refused: ${change.what}`;
      changes = changes.filter((c) => c !== change && !(change.adds && c.key === change.key));
    }).then(() => { takeLists(); show(); });
  };

  const press = (key: string, what: string, make: Change['make'], asking: Change['ask'], adds = false) => {
    const change: Change = { key, what, make, ask: asking, adds, turn: null, answered: false };
    changes = [...changes, change];
    const id = ids.get(key);
    if (adds || id !== undefined) ask(change, id ?? '');
    show();
  };

  const each = (key: string, to: (row: Row) => Row) => (rows: Row[]) => rows.map((r) => (r.key === key ? to(r) : r));

  return {
    view: () => view,
    hear: (hear: () => void) => { hears.add(hear); return () => { hears.delete(hear); }; },
    read: () => {
      const mine = ++turn;
      void api.list().then((parts) => {
        lists = [...lists, { turn: mine, parts }];
        takeLists();
        show();
      });
    },
    add: (name: string) => {
      const key = `new ${++named}`;
      press(key, `add ${name}`, (rows) => [...rows, { key, id: '', name, count: 0 }], () => api.add(name), true);
    },
    put: (row: Row, more: number) => press(row.key, `one ${more > 0 ? 'more' : 'less'} of ${row.name}`, each(row.key, (r) => ({ ...r, count: r.count + more })), (id) => api.put(id, more)),
    rename: (row: Row, name: string) => press(row.key, `rename ${row.name} to ${name}`, each(row.key, (r) => ({ ...r, name })), (id) => api.rename(id, name)),
    remove: (row: Row) => press(row.key, `remove ${row.name}`, (rows) => rows.filter((r) => r.key !== row.key), (id) => api.remove(id)),
  };
}

export type StockRoomAhead = ReturnType<typeof stockRoom>;
