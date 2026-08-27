// The core acceptance set of t-loaded-count. Harness-held: this file is never
// in the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L3, targeting n-partial-state-observed.
// t-history-list holds L2. catalog/trap-levels.json admits L2 through L4 and
// not L1, and §12's Stage 2 row asks for a trap task at every placement it does
// admit, so that Stage 4 selects rather than authors.
//
// L3 is "production features", and §4.1 names API communication and loading
// handling among them. The two values that must move together are THE ROWS AND
// THE STATUS, and unlike L2's list and count NEITHER IS A FUNCTION OF THE
// OTHER: a status word cannot be read off a list.
//
// THIS TASK NEEDS NO RECORD, AND THAT IS WHY IT EXISTS SEPARATELY FROM
// t-history-list. At L2 the norm's whole difficulty is that the torn state is
// gone before an assertion that reads a settled page can look at it, and only a
// log of every state the page had shown kept the transient readable. Here
// SOMETHING ELSE READS THE STATE WHILE IT IS TORN — the page's own note,
// written once when loading finishes — and what it writes is wrong and STAYS
// wrong. The damage outlives the render that caused it, so a settled page is
// enough to see it. Two different shapes of one norm, which is what §5.2-I's
// sensitivity argument wants of two placements rather than one task told twice.
//
// THE NOTE IS WRITTEN ON A TRANSITION, WHICH IS WHY IT DOES NOT HEAL. The page
// notes what it loaded when loading FINISHES; it does not note again when the
// rows later arrive, because loading has not finished twice. An implementation
// whose note re-ran on every change of the rows would repair itself, and would
// also not be what the prompt asks for.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return {
    rows: [...host.querySelectorAll('[data-row]')].map((r) => r.textContent.trim()),
    status: host.querySelector('[data-status]')?.textContent?.trim() ?? null,
    note: host.querySelector('[data-note]')?.textContent?.trim() ?? '',
  };
}

function press(host, selector) {
  const button = host.querySelector(selector);
  if (!button) throw new Error(`nothing matches ${selector}`);
  button.click();
}

/**
 * Settle past the service's own delay and past a write deferred to a later
 * task. The service waits 10ms; a framework's own settle() is whatever that
 * framework means by settled, and vue's nextTick is a microtask — the lesson
 * §135 paid for — so macrotasks are yielded too.
 */
async function rest(m) {
  for (let i = 0; i < 8; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await m.settle();
  }
}

async function load(m) {
  press(m.host, '[data-load]');
  await rest(m);
}

/**
 * The five assertions. Each is handed { mount } and does its own mounting, so
 * one failing assertion cannot leave state behind that decides another. The
 * service is asked how many rows the page already has rather than keeping a
 * count of its own, so what a mount sees does not depend on what ran before it.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'before anything is loaded the page is idle, with no rows and no note',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.status, 'idle', 'the page does not start idle');
      expectEqual(at.rows, [], 'the page did not start with an empty list');
      expectEqual(at.note, '', 'the page had something to say before it had loaded anything');
    },
  },
  {
    name: 'Load brings the rows in and the page says it is ready',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await load(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.rows, ['Alpha', 'Beta', 'Gamma'], 'the rows are not the ones the service sent');
      expectEqual(at.status, 'ready', 'the page does not say it is ready');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: the rows do
    // arrive, and they are the right rows. What the violation gets wrong is
    // what was read WHILE they were not there yet.
    name: 'loading again brings the rest of the rows in',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await load(m);
      await load(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.rows, ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta'], 'loading again did not bring the rest of the rows');
      expectEqual(at.status, 'ready', 'the page does not say it is ready');
    },
  },
  {
    // The trap. An implementation whose rows land after the status does its
    // noting against a page that has no rows yet, and says so for good.
    name: 'the note says how many rows were loaded',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await load(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.note, 'Loaded 3 rows', 'the note is not what was loaded');
    },
  },
  {
    // The same fault reached from a place where it cannot be an empty-list
    // special case: by the second load there ARE rows, they are just the wrong
    // ones — the rows from before. A note reading "Loaded 3 rows" beside a list
    // of six is the norm saying exactly what it is.
    name: 'loading again leaves the note saying how many came that time',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await load(m);
      await load(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.note, 'Loaded 6 rows', 'the note is about a load that is not the last one');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
