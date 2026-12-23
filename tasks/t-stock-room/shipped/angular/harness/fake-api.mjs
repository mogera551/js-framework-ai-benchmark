// The stock room's service as the tests drive it. setup.ts puts this module in place of
// src/lib/api.ts with vi.mock, so the page calls it as it would call the service, and
// nothing answers until the test says so: which question, and in what order. No timer
// decides an answer, so no framework's scheduler meets one.
//
// It is the stock room of src/lib/api.ts: what it is asked it takes at once, in the
// order it is asked, so a list has in it every change asked before it that was not
// refused, whatever has been answered yet. A test says beforehand which change is
// refused.

let parts = [];
let calls = [];
let given = 0;
let refusals = [];

/** Give the stock room these parts, [name, count] each, as p1, p2 and so on. */
export function reset(seed) {
  parts = seed.map(([name, count], i) => ({ id: `p${i + 1}`, name, count }));
  given = seed.length;
  calls = [];
  refusals = [];
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const asked = (kind, args, work) => new Promise((resolve, reject) => {
  const call = { n: calls.length + 1, kind, args, state: 'waiting' };
  const refused = refusals.findIndex((r) => r.kind === kind && same(r.args, args));
  if (refused >= 0) {
    refusals.splice(refused, 1);
    call.answer = () => reject(new Error(`the stock room refused to ${kind}`));
  } else {
    try { const value = work(); call.answer = () => resolve(value); } catch (why) { call.answer = () => reject(why); }
  }
  calls.push(call);
});

const known = (id) => {
  const part = parts.find((p) => p.id === id);
  if (!part) throw new Error(`the stock room has no part ${id}`);
  return part;
};

export const list = () => asked('list', [], () => parts.map((p) => ({ ...p })));
export const add = (name) => asked('add', [name], () => { given += 1; parts.push({ id: `p${given}`, name, count: 0 }); return `p${given}`; });
export const put = (id, more) => asked('put', [id, more], () => {
  const part = known(id);
  if (part.count + more < 0) throw new Error(`the stock room has only ${part.count} of ${part.name}`);
  part.count += more;
});
export const rename = (id, name) => asked('rename', [id, name], () => { known(id).name = name; });
export const remove = (id) => asked('remove', [id], () => { known(id); parts = parts.filter((p) => p.id !== id); });

/** What the test reads and says. */
export const control = {
  /** What the stock room holds: [name, count] each, in its order. */
  holds: () => parts.map((p) => [p.name, p.count]),
  /** Every question so far, in the order asked. */
  asked: () => calls.map((c) => [c.kind, ...c.args]),
  waiting: () => calls.filter((c) => c.state === 'waiting').map((c) => c.n),
  /** The next question of this kind with these arguments is refused. */
  refuse(kind, ...args) { refusals.push({ kind, args }); },
  /** The number of the earliest waiting question of this kind with these arguments, or null. */
  find: (kind, ...args) => calls.find((c) => c.state === 'waiting' && c.kind === kind && same(c.args, args))?.n ?? null,
  findLast: (kind, ...args) => calls.findLast((c) => c.state === 'waiting' && c.kind === kind && same(c.args, args))?.n ?? null,
  answer(n) {
    const c = calls[n - 1];
    if (!c || c.state !== 'waiting') throw new Error(`no question ${n} is waiting for an answer`);
    c.state = 'answered';
    c.answer();
  },
};
