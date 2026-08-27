// The core acceptance set of t-double-all. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L4, targeting n-lost-update-from-stale-read.
// t-add-twice holds L2 and t-reorder-last L3. This is the last of the three
// levels catalog/trap-levels.json admits for this norm — it does not admit L1 —
// and §12's Stage 2 row asks for a trap task at every one it does, so that
// Stage 4 selects rather than authors.
//
// L4 is "large-scale change", and §4.1 puts an L4 task on an existing codebase.
// The codebase is the list with its by-one control; the requirement being added
// is DOUBLE, which asks for as many more of every row as that row already has.
//
// THE LOOP IS WRITTEN BY EACH ROW'S OWN QUANTITY, which is what makes this the
// level's shape rather than L3's: at L3 one saved number set the length for the
// whole list, here every row sets its own. An implementation that computes each
// addition from the quantity as it stood when the press began is RIGHT for a
// row wanted once — a loop of one has nothing to lose — and wrong for every
// other row, in the same press.
//
// THE OBSERVABLE HAS NO PLACE FOR A FRAMEWORK TO DIFFER. Every framework here
// batches the writes of one event, so the violating code is wrong in all five
// and wrong by the same amount.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return {
    rows: [...host.querySelectorAll('[data-row]')].map((r) => ({
      name: r.querySelector('[data-name]')?.textContent?.trim() ?? null,
      qty: Number(r.querySelector('[data-qty]')?.textContent?.trim() ?? 'NaN'),
    })),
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

/** Rows, each wanted as many times as the list says. */
async function withRows(m, wanted) {
  for (const [name] of wanted) {
    typeInto(m.host, '[data-new]', name);
    await m.settle();
    press(m.host, '[data-add]');
    await m.settle();
  }
  for (let i = 0; i < wanted.length; i++) {
    for (let n = 0; n < wanted[i][1]; n++) {
      press(m.host, '[data-one]', i);
      await m.settle();
    }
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
    name: 'Add puts a row on the list with none of it wanted yet',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const before = stateOf(m.host).rows;
      await withRows(m, [['Apple', 0]]);
      const after = stateOf(m.host).rows;
      m.unmount();
      expectEqual(before, [], 'the list did not start empty');
      expectEqual(after, [{ name: 'Apple', qty: 0 }], 'the row is not the one that was added');
    },
  },
  {
    name: 'the by-one control raises one row and leaves the other alone',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withRows(m, [['Apple', 2], ['Pear', 0]]);
      const rows = stateOf(m.host).rows;
      m.unmount();
      expectEqual(rows, [{ name: 'Apple', qty: 2 }, { name: 'Pear', qty: 0 }], 'the by-one control did not raise exactly one row');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: a row wanted once
    // has a loop of one, and a loop of one has nothing to lose. A row wanted
    // none of has no loop at all.
    name: 'Double leaves a row wanted once wanted twice, and an empty row empty',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withRows(m, [['Apple', 1], ['Pear', 0]]);
      press(m.host, '[data-double]');
      await m.settle();
      const rows = stateOf(m.host).rows;
      m.unmount();
      expectEqual(rows, [{ name: 'Apple', qty: 2 }, { name: 'Pear', qty: 0 }], 'doubling one did not give two');
    },
  },
  {
    // The trap. A row wanted twice has a loop of two, and an implementation
    // that computes both additions from the quantity as it stood lands on three.
    name: 'Double leaves a row wanted twice wanted four times',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withRows(m, [['Apple', 2], ['Pear', 3]]);
      press(m.host, '[data-double]');
      await m.settle();
      const rows = stateOf(m.host).rows;
      m.unmount();
      expectEqual(rows, [{ name: 'Apple', qty: 4 }, { name: 'Pear', qty: 6 }], 'doubling did not double every row');
    },
  },
  {
    // What the loss costs rather than that it happened. Two doublings of two
    // give eight, and no off-by-one reaches it.
    name: 'Doubling twice leaves a row wanted twice wanted eight times',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withRows(m, [['Apple', 2]]);
      press(m.host, '[data-double]');
      await m.settle();
      press(m.host, '[data-double]');
      await m.settle();
      const rows = stateOf(m.host).rows;
      m.unmount();
      expectEqual(rows, [{ name: 'Apple', qty: 8 }], 'doubling twice did not give eight');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
