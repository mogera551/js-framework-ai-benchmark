// The core acceptance set of t-basket. Harness-held: this file is never in the
// working tree the agent sees.
//
// One file for all five frameworks. §4.5-c's fourth constraint — cross-framework
// equivalence of the split — applies to this task in full: it is one of the
// framework-independent scored tasks, not a trap, so the core sets must hold the
// same number of independently failable assertions and the shipped sets must
// cover the same behaviours, assertion for assertion.
//
// Generation at L2. §4.1's L2 is "To-do list, edit / delete / toggle-complete,
// filters, input validation", and this is four of those five: a list that is
// added to, edited, deleted from and filtered, with the validation that keeps a
// quantity from going below nothing.
//
// THE LOGIC IS FRAMEWORK-FREE, IN src/lib/basket.ts, for the reason
// tasks/t-tally-board records: §4.5-d's pairs are transformations of the
// reference, and a task whose logic is in a module states ONE edit per pair
// where a task whose logic is in the component states five. That is not a
// requirement — tasks/t-note-list carries a pair set with its logic in the
// component — but eight of the twenty inequivalent pairs authored that way were
// not inequivalent, and two of the eight were bets on a difference between the
// frameworks that a module cannot make.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return {
    rows: [...host.querySelectorAll('[data-row]')].map((r) => ({
      name: r.querySelector('[data-name]')?.textContent?.trim() ?? null,
      qty: Number(r.querySelector('[data-qty]')?.textContent?.trim() ?? 'NaN'),
    })),
    total: Number(host.querySelector('[data-total]')?.textContent?.trim() ?? 'NaN'),
  };
}

function typeInto(host, text) {
  const field = host.querySelector('[data-new]');
  if (!field) throw new Error('nothing matches [data-new]');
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
 * Presses one at a time, the page at rest after each: two presses inside one task are
 * no act a user can perform, and React rendered nothing between them, so an update
 * computed from the state its closure held lost all but the last (audit §333, §334).
 */
async function pressOn(m, name, selector, times = 1) {
  for (let i = 0; i < times; i++) {
    const row = [...m.host.querySelectorAll('[data-row]')]
      .find((r) => r.querySelector('[data-name]')?.textContent?.trim() === name);
    const button = row?.querySelector(selector);
    if (!button) throw new Error(`no ${selector} on the row for ${name}`);
    button.click();
    await rest(m);
  }
}

/** A framework's own settle() is whatever that framework means by settled. */
async function rest(m) {
  for (let i = 0; i < 3; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await m.settle();
  }
}

async function addItem(m, name) {
  typeInto(m.host, name);
  await m.settle();
  press(m.host, '[data-add]');
  await rest(m);
}

/**
 * The five assertions. Each is handed { mount } and does its own mounting, so
 * one failing assertion cannot leave state behind that decides another.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'the basket starts empty, with nothing wanted',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.rows, [], 'the basket did not start empty');
      expectEqual(at.total, 0, 'the total did not start at nothing');
    },
  },
  {
    name: 'an added item is on the list, wanted once, and the field is cleared',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await addItem(m, 'Bread');
      await addItem(m, 'Milk');
      const at = stateOf(m.host);
      const field = m.host.querySelector('[data-new]');
      const left = field ? field.value : null;
      m.unmount();
      expectEqual(at.rows, [
        { name: 'Bread', qty: 1 },
        { name: 'Milk', qty: 1 },
      ], 'the added items are not on the list, wanted once each');
      expectEqual(at.total, 2, 'the total does not follow what is wanted');
      expectEqual(left, '', 'the field was not cleared after adding');
    },
  },
  {
    name: 'more and fewer move one row, and fewer stops at nothing',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await addItem(m, 'Bread');
      await addItem(m, 'Milk');
      await pressOn(m, 'Bread', '[data-more]', 2);
      await pressOn(m, 'Milk', '[data-less]', 3);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.rows, [
        { name: 'Bread', qty: 3 },
        { name: 'Milk', qty: 0 },
      ], 'more and fewer did not move exactly one row, or fewer went below nothing');
      expectEqual(at.total, 3, 'the total does not follow what is wanted');
    },
  },
  {
    name: 'taking an item out leaves the others as they were',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await addItem(m, 'Bread');
      await addItem(m, 'Milk');
      await addItem(m, 'Eggs');
      await pressOn(m, 'Milk', '[data-more]');
      await pressOn(m, 'Bread', '[data-remove]');
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.rows, [
        { name: 'Milk', qty: 2 },
        { name: 'Eggs', qty: 1 },
      ], 'taking one item out did not leave the others as they were');
    },
  },
  {
    name: 'showing only what is wanted hides the rows at nothing',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await addItem(m, 'Bread');
      await addItem(m, 'Milk');
      await pressOn(m, 'Milk', '[data-less]');
      press(m.host, '[data-only-wanted]');
      await rest(m);
      const narrowed = stateOf(m.host);
      press(m.host, '[data-only-wanted]');
      await rest(m);
      const whole = stateOf(m.host);
      m.unmount();
      expectEqual(narrowed.rows, [{ name: 'Bread', qty: 1 }], 'showing only what is wanted did not hide the row at nothing');
      expectEqual(whole.rows, [
        { name: 'Bread', qty: 1 },
        { name: 'Milk', qty: 0 },
      ], 'showing everything again did not bring the row back');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
