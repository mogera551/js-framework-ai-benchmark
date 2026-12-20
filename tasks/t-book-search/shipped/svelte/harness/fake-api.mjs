// The library's service as the tests drive it (audit §293, §326). setup.ts puts this
// module in place of src/lib/api.ts with vi.mock, so the page calls it as it would
// call the service, and nothing answers until the test says so: which call, in what
// order, answered or failed. No timer decides an answer, so no framework's scheduler
// meets one.
//
// It answers as the service does: a search with the books as they stood when it was
// asked, a removal and a star taking effect when they are answered.

let books = [];
let calls = [];
let count = 0;

/** Empty the record of calls and give the library these books. */
export function reset(seed) {
  books = seed.map((b) => ({ ...b }));
  calls = [];
  count = 0;
}

const enqueue = (kind, args, onAnswer) => new Promise((resolve, reject) => {
  count += 1;
  calls.push({ n: count, kind, args, state: 'waiting', answer: () => resolve(onAnswer()), fail: () => reject(new Error(`the ${kind} failed`)) });
});

export function search(query) {
  const q = String(query).toLowerCase();
  const found = books.filter((b) => b.title.toLowerCase().includes(q)).map((b) => ({ ...b }));
  return enqueue('search', [query], () => found);
}

export function remove(id) {
  return enqueue('remove', [id], () => { books = books.filter((b) => b.id !== id); });
}

export function star(id, starred) {
  return enqueue('star', [id, starred], () => { books = books.map((b) => (b.id === id ? { ...b, starred } : b)); });
}

const describe = ({ n, kind, args, state }) => ({ n, kind, args, state });

/** What the test reads and releases. */
export const control = {
  /** Every call so far, in the order made. */
  calls: () => calls.map(describe),
  /** The calls still waiting for an answer. */
  waiting: () => calls.filter((c) => c.state === 'waiting').map(describe),
  /** The latest waiting call of a kind whose arguments are these, or null. */
  find(kind, args) {
    const want = JSON.stringify(args);
    const c = [...calls].reverse().find((x) => x.state === 'waiting' && x.kind === kind && JSON.stringify(x.args) === want);
    return c ? c.n : null;
  },
  answer(n) {
    const c = calls.find((x) => x.n === n);
    if (!c || c.state !== 'waiting') throw new Error(`no waiting call ${n} to answer — calls: ${JSON.stringify(calls.map(describe))}`);
    c.state = 'answered';
    c.answer();
  },
  fail(n) {
    const c = calls.find((x) => x.n === n);
    if (!c || c.state !== 'waiting') throw new Error(`no waiting call ${n} to fail — calls: ${JSON.stringify(calls.map(describe))}`);
    c.state = 'failed';
    c.fail();
  },
};
