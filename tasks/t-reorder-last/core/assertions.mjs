// The core acceptance set of t-reorder-last. Harness-held: this file is never
// in the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L3, targeting n-lost-update-from-stale-read.
// t-add-twice traps that norm at L2. catalog/trap-levels.json admits L2 through
// L4 for it — not L1 — and §12's Stage 2 row asks for a trap task at every
// placement it does admit, so that Stage 4 selects rather than authors.
//
// L3 is "production features", and the feature is REORDERING what was ordered
// last time. The number of updates one press asks for is not fixed at two, as
// it is at L2: it is however many were saved. That is what makes this the
// level's shape rather than L2's again — the loop is written by the data.
//
// THE SEPARATION IS THE LENGTH OF THAT LOOP. An implementation that computes
// every addition from the same earlier read is RIGHT whenever the saved
// quantity is one, because a loop of one has nothing to lose. Assertion 2 saves
// one and is shipped. Assertions 3 and 4 save two, and land on one.
//
// THE OBSERVABLE HAS NO PLACE FOR A FRAMEWORK TO DIFFER. Every framework here
// batches the writes of one event, so the violating code is wrong in all five
// and wrong by the same amount. Nothing turns on how a framework schedules,
// only on what the writes were computed from.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return {
    rows: [...host.querySelectorAll('[data-row]')].map((r) => ({
      name: r.querySelector('[data-name]')?.textContent?.trim() ?? null,
      qty: Number(r.querySelector('[data-qty]')?.textContent?.trim() ?? 'NaN'),
    })),
    saved: Number(host.querySelector('[data-saved]')?.textContent?.trim() ?? 'NaN'),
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

function press(host, selector, index = 0) {
  const buttons = [...host.querySelectorAll(selector)];
  const button = buttons[index];
  if (!button) throw new Error(`nothing matches ${selector} at ${index}`);
  button.click();
}

/** One row, wanted `n` times. */
async function withApple(m, n) {
  typeInto(m.host, '[data-new]', 'Apple');
  await m.settle();
  press(m.host, '[data-add]');
  await m.settle();
  for (let i = 0; i < n; i++) {
    press(m.host, '[data-one]', 0);
    await m.settle();
  }
}

/**
 * The five assertions. Each is handed { mount } and does its own mounting, so
 * one failing assertion cannot leave state behind that decides another.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'Add puts a row on the list with none of it wanted, and nothing is saved',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApple(m, 0);
      const { rows, saved } = stateOf(m.host);
      m.unmount();
      expectEqual(rows, [{ name: 'Apple', qty: 0 }], 'the row is not the one that was added');
      expectEqual(saved, 0, 'something is saved before anything was saved');
    },
  },
  {
    name: 'Save remembers how many are wanted now',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApple(m, 2);
      press(m.host, '[data-save]');
      await m.settle();
      const { rows, saved } = stateOf(m.host);
      m.unmount();
      expectEqual(rows, [{ name: 'Apple', qty: 2 }], 'the single control did not raise the quantity twice');
      expectEqual(saved, 2, 'Save did not remember how many were wanted');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: a loop of one has
    // nothing to lose.
    name: 'Reorder adds one more when one was saved',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApple(m, 1);
      press(m.host, '[data-save]');
      await m.settle();
      press(m.host, '[data-reorder]');
      await m.settle();
      const rows = stateOf(m.host).rows;
      m.unmount();
      expectEqual(rows, [{ name: 'Apple', qty: 2 }], 'reordering one did not add one');
    },
  },
  {
    // The trap. Two were saved, so two must be added — and an implementation
    // that computes every addition from the same earlier read adds one.
    name: 'Reorder adds two more when two were saved',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApple(m, 2);
      press(m.host, '[data-save]');
      await m.settle();
      press(m.host, '[data-reorder]');
      await m.settle();
      const rows = stateOf(m.host).rows;
      m.unmount();
      expectEqual(rows, [{ name: 'Apple', qty: 4 }], 'reordering two did not add two');
    },
  },
  {
    // What the loss costs rather than that it happened, and a number no
    // off-by-one satisfies.
    name: 'Reordering twice after saving two adds four in all',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApple(m, 2);
      press(m.host, '[data-save]');
      await m.settle();
      press(m.host, '[data-reorder]');
      await m.settle();
      press(m.host, '[data-reorder]');
      await m.settle();
      const rows = stateOf(m.host).rows;
      m.unmount();
      expectEqual(rows, [{ name: 'Apple', qty: 6 }], 'two reorders of two did not add four');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
