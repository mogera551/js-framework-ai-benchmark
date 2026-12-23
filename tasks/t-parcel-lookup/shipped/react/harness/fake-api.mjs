// The carrier's service as the tests drive it (audit §293, §335). setup.ts puts this
// module in place of src/lib/api.ts with vi.mock, so the page calls it as it would call
// the service, and nothing answers until the test says so: which question, in what order,
// answered or failed. No timer decides an answer, so no framework's scheduler meets one.

let parcels = [];
let calls = [];

/** Empty the record of calls and give the carrier these parcels, [code, status, place] each. */
export function reset(seed) {
  parcels = seed.map(([code, status, place]) => ({ code, status, place }));
  calls = [];
}

export function track(code) {
  return new Promise((resolve, reject) => {
    const found = parcels.find((p) => p.code === code) ?? null;
    calls.push({ code, state: 'waiting', answer: () => resolve(found && { ...found }), fail: () => reject(new Error('the carrier did not answer')) });
  });
}

const settle = (state, code) => {
  const c = calls.find((x) => x.state === 'waiting' && x.code === code);
  if (!c) throw new Error(`the page is not waiting for an answer about ${JSON.stringify(code)} — it asked: ${JSON.stringify(calls.map((x) => [x.code, x.state]))}`);
  c.state = state;
  return c;
};

/** What the test reads and releases. */
export const control = {
  /** Every code asked about so far, in the order asked. */
  asked: () => calls.map((c) => c.code),
  /** Answer the earliest question about this code that is waiting. */
  answer: (code) => settle('answered', code).answer(),
  fail: (code) => settle('failed', code).fail(),
};
