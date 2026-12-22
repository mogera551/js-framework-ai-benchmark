// The core acceptance set of t-tally-board. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5-c's fourth constraint — cross-framework
// equivalence of the split — applies to this task in full: it is one of the
// framework-independent scored tasks, not a trap, so the core sets must hold the
// same number of independently failable assertions and the shipped sets must
// cover the same behaviours, assertion for assertion. One file is how that is
// met rather than claimed.
//
// Generation at L1. §4.1's L1 is "Hello World, counter, input echo, list
// rendering", and this is the counter half of that list where tasks/t-note-list
// is the list-rendering half — Generation × L1 takes two tasks and these are
// the two.
//
// THE LOGIC IS FRAMEWORK-FREE, IN src/lib/tally.ts, and that is a decision
// about the PAIR SET rather than about the page. §4.5-d's in-class pairs are
// transformations of the reference, and a task whose logic lives in the
// component needs one edit per framework to state a single transformation —
// tasks/t-note-list states five for each of its eight. A task whose logic is in
// a module states one, and it lands identically in all five trees. The same
// goes for the inequivalent ten. tasks/t-repair-todo is built this way for the
// same reason.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return {
    rows: [...host.querySelectorAll('[data-row]')].map((r) => ({
      label: r.querySelector('[data-label]')?.textContent?.trim() ?? null,
      count: Number(r.querySelector('[data-count]')?.textContent?.trim() ?? 'NaN'),
    })),
    total: Number(host.querySelector('[data-total]')?.textContent?.trim() ?? 'NaN'),
  };
}

/** Presses one at a time, the page at rest after each: two presses inside one task are no act a user can perform (audit §333, §334). */
async function bump(m, label, times = 1) {
  for (let i = 0; i < times; i++) {
    const row = [...m.host.querySelectorAll('[data-row]')]
      .find((r) => r.querySelector('[data-label]')?.textContent?.trim() === label);
    const button = row?.querySelector('[data-bump]');
    if (!button) throw new Error(`no counter for ${label}`);
    button.click();
    await rest(m);
  }
}

function press(host, selector) {
  const button = host.querySelector(selector);
  if (!button) throw new Error(`nothing matches ${selector}`);
  button.click();
}

/** A framework's own settle() is whatever that framework means by settled. */
async function rest(m) {
  for (let i = 0; i < 3; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await m.settle();
  }
}

/**
 * The four assertions. Each is handed { mount } and does its own mounting, so
 * one failing assertion cannot leave state behind that decides another.
 *
 * §6.4's n_core_min is 3; this holds four, and each is independently failable:
 * an implementation can get the starting state right and the counting wrong, or
 * the counting right and the total wrong, or all three and the reset wrong.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'the board starts with every tally at nothing, and a total of nothing',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.rows, [
        { label: 'Apples', count: 0 },
        { label: 'Pears', count: 0 },
      ], 'the board did not start as two tallies at nothing');
      expectEqual(at.total, 0, 'the total did not start at nothing');
    },
  },
  {
    name: 'counting one tally raises that one and leaves the other alone',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await bump(m, 'Apples');
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.rows, [
        { label: 'Apples', count: 1 },
        { label: 'Pears', count: 0 },
      ], 'counting one tally did not raise exactly that one');
    },
  },
  {
    name: 'the total is what the tallies come to, however they were counted',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await bump(m, 'Apples', 3);
      await bump(m, 'Pears', 2);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.rows, [
        { label: 'Apples', count: 3 },
        { label: 'Pears', count: 2 },
      ], 'the tallies do not hold what was counted into them');
      expectEqual(at.total, 5, 'the total is not what the tallies come to');
    },
  },
  {
    name: 'Start again puts every tally back to nothing',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await bump(m, 'Apples', 2);
      await bump(m, 'Pears', 1);
      press(m.host, '[data-reset]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.rows, [
        { label: 'Apples', count: 0 },
        { label: 'Pears', count: 0 },
      ], 'starting again did not put every tally back to nothing');
      expectEqual(at.total, 0, 'the total did not follow the tallies back');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
