// The core acceptance set of t-history-list. Harness-held: this file is never
// in the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L2, targeting n-partial-state-observed. It is
// the first task in this repository against that norm.
// catalog/trap-levels.json admits L2 through L4 for it — not L1, on the ground
// that a minimal build has no second value for the first to be out of step with
// — and §12's Stage 2 row asks for a trap task at every placement it does
// admit, so that Stage 4 selects rather than authors.
//
// L2 is "standard CRUD", and the two values that move together are the list and
// the count of it. The reader that can land between them is the HISTORY: the
// page records every state it has shown, in the order it showed them, which is
// an ordinary audit panel and is also the only way a transient state can be
// read after it has passed.
//
// WITHOUT THE HISTORY THIS NORM CANNOT BE TRAPPED BY A CORE SET AT ALL. Every
// assertion here reads the DOM after settling, and by then the pair is
// consistent again. The history is what makes a state that existed for one
// render still be there to fail on.
//
// THE OBSERVABLE DOES HAVE A PLACE FOR A FRAMEWORK TO DIFFER, WHICH EVERY
// OTHER TASK IN THIS POOL CLAIMED IT DID NOT. The claim was written here first
// and the measurement refuted it twice, so what stands here is what was
// measured:
//
//   - angular's zoneless scheduler runs change detection on a TASK, not on a
//     microtask. A count written in queueMicrotask lands BEFORE the render, so
//     there was no torn state to record and caught_beyond_shipped was 0 over a
//     control that was genuinely violating. The four deferring controls write
//     the count in setTimeout(0), which is after react's synchronous flush,
//     after vue's and svelte's microtask flush, and after angular's scheduled
//     pass.
//   - solid does not batch the two writes of one handler AT ALL, so the plain
//     correct implementation already renders once with the pair out of step.
//     reference_clean was false over a right reference. Solid's reference says
//     batch() and solid's control is that batch removed.
//
// What the five controls exhibit is one norm. What it takes to exhibit it is a
// property of the framework, and the assertions below do not care which it was:
// they read the record and ask whether a state the page was never meant to be
// in is in it.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return {
    rows: [...host.querySelectorAll('[data-row]')].map((r) => r.textContent.trim()),
    count: Number(host.querySelector('[data-count]')?.textContent?.trim() ?? 'NaN'),
    history: [...host.querySelectorAll('[data-entry]')].map((e) => e.textContent.trim()),
  };
}

function typeInto(host, selector, text) {
  const field = host.querySelector(selector);
  if (!field) throw new Error(`nothing matches ${selector}`);
  const setValue = Object.getOwnPropertyDescriptor(
    field.ownerDocument.defaultView.HTMLInputElement.prototype,
    'value',
  ).set;
  setValue.call(field, text);
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
}

function press(host, selector) {
  const button = host.querySelector(selector);
  if (!button) throw new Error(`nothing matches ${selector}`);
  button.click();
}

/**
 * Settle far enough that a write deferred to a microtask has landed and been
 * rendered. A framework's own settle() is whatever that framework means by
 * settled, and vue's nextTick is a microtask — the lesson §135 paid for — so a
 * macrotask is yielded too.
 */
async function rest(m) {
  for (let i = 0; i < 4; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await m.settle();
  }
}

async function addRow(m, name) {
  typeInto(m.host, '[data-new]', name);
  await m.settle();
  press(m.host, '[data-add]');
  await rest(m);
}

/** An entry reads "N rows, count M"; this pulls the two numbers back out. */
function halvesOf(entry) {
  const match = /^(\d+) rows, count (\d+)$/.exec(entry);
  if (!match) throw new Error(`an entry does not read "N rows, count M": ${JSON.stringify(entry)}`);
  return { rows: Number(match[1]), count: Number(match[2]) };
}

/**
 * The five assertions. Each is handed { mount } and does its own mounting, so
 * one failing assertion cannot leave state behind that decides another.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'Add puts a row on the list and the count follows',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const before = stateOf(m.host);
      await addRow(m, 'Apple');
      await addRow(m, 'Pear');
      const after = stateOf(m.host);
      m.unmount();
      expectEqual(before.rows, [], 'the list did not start empty');
      expectEqual(before.count, 0, 'the count did not start at zero');
      expectEqual(after.rows, ['Apple', 'Pear'], 'the rows are not the ones that were added');
      expectEqual(after.count, 2, 'the count does not follow the number of rows');
    },
  },
  {
    name: 'the history starts with the empty state',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const history = stateOf(m.host).history;
      m.unmount();
      expectEqual(history, ['0 rows, count 0'], 'the history does not start with the state the page starts in');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: by the time
    // anything is read the pair has caught up, and the LAST entry is the state
    // the page is in. What the violation leaves behind is an entry in the
    // middle, which this assertion does not look at.
    name: 'the last entry in the history is the state the page is now in',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await addRow(m, 'Apple');
      const { rows, count, history } = stateOf(m.host);
      m.unmount();
      expectEqual(history[history.length - 1], `${rows.length} rows, count ${count}`, 'the last entry is not the state the page is in');
    },
  },
  {
    // The trap. An implementation that writes the count in a later flush than
    // the list renders once with the two out of step, and the history keeps it.
    name: 'no entry in the history has the count out of step with the rows',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await addRow(m, 'Apple');
      await addRow(m, 'Pear');
      const history = stateOf(m.host).history;
      m.unmount();
      const torn = history.map(halvesOf).filter((h) => h.rows !== h.count);
      expectEqual(torn, [], 'the history holds a state the page was never meant to be in');
    },
  },
  {
    // The same thing said as a whole rather than as a filter: after two Adds
    // the page has been in exactly three states.
    name: 'after two Adds the history is exactly the three states passed through',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await addRow(m, 'Apple');
      await addRow(m, 'Pear');
      const history = stateOf(m.host).history;
      m.unmount();
      expectEqual(history, ['0 rows, count 0', '1 rows, count 1', '2 rows, count 2'], 'the page passed through states it was not meant to');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
