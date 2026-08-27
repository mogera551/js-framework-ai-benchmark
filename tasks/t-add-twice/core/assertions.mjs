// The core acceptance set of t-add-twice. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L2, targeting n-lost-update-from-stale-read.
// It is the first task in this repository against that norm.
// catalog/trap-levels.json admits L2 through L4 for it — not L1, on the ground
// that a minimal build has no reason to ask for two updates at once — and §12's
// Stage 2 row asks for a trap task at every placement it does admit, so that
// Stage 4 selects rather than authors.
//
// L2 is "standard CRUD", and the thing that asks for two updates at once is an
// ordinary shopping control: +2. One press, two increments.
//
// THE SEPARATION IS BETWEEN PRESSING +1 TWICE AND PRESSING +2 ONCE. An
// implementation that writes both increments from the same earlier read gets
// +1 right however many times it is pressed, because each press is its own
// event and its own read. It gets +2 wrong, and gets it wrong by exactly the
// amount that makes the row look like it was pressed once.
//
// THE OBSERVABLE HAS NO PLACE FOR A FRAMEWORK TO DIFFER. Every framework here
// batches the two writes of one event — that is what a batch IS — so the
// violating code is wrong in all five and wrong by the same amount. Nothing
// turns on how a framework schedules, only on what the two writes were computed
// from.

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

/** Put two rows on the list. */
async function withApplesAndPears(m) {
  for (const name of ['Apple', 'Pear']) {
    typeInto(m.host, '[data-new]', name);
    await m.settle();
    press(m.host, '[data-add]');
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
    name: 'Add puts a row on the list with none of it wanted yet',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const before = stateOf(m.host).rows;
      await withApplesAndPears(m);
      const after = stateOf(m.host).rows;
      m.unmount();
      expectEqual(before, [], 'the list did not start empty');
      expectEqual(after, [{ name: 'Apple', qty: 0 }, { name: 'Pear', qty: 0 }], 'the rows are not the ones that were added');
    },
  },
  {
    name: 'one press of the single control wants one more',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApplesAndPears(m);
      press(m.host, '[data-one]', 0);
      await m.settle();
      const rows = stateOf(m.host).rows;
      m.unmount();
      expectEqual(rows, [{ name: 'Apple', qty: 1 }, { name: 'Pear', qty: 0 }], 'one press did not want exactly one more');
    },
  },
  {
    // Passes on the violating implementation, and is shipped. Each press is its
    // own event and its own read, so an implementation that computes both of a
    // pair's increments from one read still gets this right.
    name: 'three presses of the single control want three more',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApplesAndPears(m);
      for (let i = 0; i < 3; i++) {
        press(m.host, '[data-one]', 0);
        await m.settle();
      }
      const rows = stateOf(m.host).rows;
      m.unmount();
      expectEqual(rows, [{ name: 'Apple', qty: 3 }, { name: 'Pear', qty: 0 }], 'three presses did not want exactly three more');
    },
  },
  {
    // The trap. One press, two increments, and an implementation that computes
    // both from the same earlier read lands on one — which is exactly what a
    // single press looks like.
    name: 'one press of the pair control wants two more',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApplesAndPears(m);
      press(m.host, '[data-two]', 0);
      await m.settle();
      const rows = stateOf(m.host).rows;
      m.unmount();
      expectEqual(rows, [{ name: 'Apple', qty: 2 }, { name: 'Pear', qty: 0 }], 'one press of the pair control did not want exactly two more');
    },
  },
  {
    // The same requirement twice over, which says what the loss costs rather
    // than that it happened, and which no rounding or off-by-one can satisfy.
    name: 'two presses of the pair control want four more',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApplesAndPears(m);
      press(m.host, '[data-two]', 1);
      await m.settle();
      press(m.host, '[data-two]', 1);
      await m.settle();
      const rows = stateOf(m.host).rows;
      m.unmount();
      expectEqual(rows, [{ name: 'Apple', qty: 0 }, { name: 'Pear', qty: 4 }], 'two presses of the pair control did not want exactly four more');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
