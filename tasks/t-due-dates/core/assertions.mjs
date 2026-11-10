// The core acceptance set of t-due-dates. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5-c's fourth constraint applies to this
// task in full: it is one of the framework-independent scored tasks, not a trap.
//
// Modification at L3. §4.1's Modification is "Add features or change
// specifications in existing code; the absence of regressions is additionally
// measured", and L3 is production features. The existing code is a plan — a
// list of things to do, added to and taken from — and the feature being added
// is DATES: a date on each thing, the list in date order, and a mark on
// anything already past.
//
// THE ABSENCE OF REGRESSIONS IS WHAT THE FIRST AND LAST ASSERTIONS ARE FOR.
// §2.2 computes new_regressions[] against the repository as handed over, and
// §4.1 says Modification measures it additionally — so the core set has to hold
// assertions about what the starting tree ALREADY DID, or "no regressions" is a
// claim about a population of zero. Assertions 1 and 5 pass on the starting tree
// and must still pass afterwards; assertions 2, 3 and 4 are the feature.
//
// TODAY IS GIVEN AND NOT READ. src/lib/plan.ts exports the day the page treats
// as today, because a page that read the clock would be a different page every
// morning and an assertion about what is past would expire. That is a property
// of the task and not a limitation of the harness.
//
// THE LOGIC IS FRAMEWORK-FREE, IN src/lib/plan.ts, for the reason
// tasks/t-tally-board records.

/**
 * What the page says, read through the DOM contract the prompt fixes.
 *
 * THE MARK IS READ ON THE ROW AS WELL AS BELOW IT (audit §228). The variants
 * say a past row "carries `[data-overdue]`" and that it "appears on a row" —
 * most naturally an attribute of the row element itself — while the reference
 * puts it on a <span> inside the row, and this read used to be
 * `r.querySelector`, which never sees `r`. The reference with the mark moved
 * onto the row built and failed exactly the assertion below, and so did every
 * t-due-dates run of every model and framework, at every submission (audit
 * §227). The prompt leaves both placements open, so both are accepted — 0.9's
 * item 4 tolerance form. "No other row does" still holds either way: a row that
 * is not past carries the mark nowhere.
 */
export function stateOf(host) {
  return [...host.querySelectorAll('[data-row]')].map((r) => ({
    text: r.querySelector('[data-text]')?.textContent?.trim() ?? null,
    due: r.querySelector('[data-due-shown]')?.textContent?.trim() ?? '',
    overdue: r.matches('[data-overdue]') || r.querySelector('[data-overdue]') !== null,
  }));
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

function removeRow(host, text) {
  const row = [...host.querySelectorAll('[data-row]')]
    .find((r) => r.querySelector('[data-text]')?.textContent?.trim() === text);
  const button = row?.querySelector('[data-remove]');
  if (!button) throw new Error(`no row for ${text}`);
  button.click();
}

/** A framework's own settle() is whatever that framework means by settled. */
async function rest(m) {
  for (let i = 0; i < 3; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await m.settle();
  }
}

/** Today, as src/lib/plan.ts fixes it. */
const TODAY = '2026-03-15';

async function addItem(m, text, due = '') {
  typeInto(m.host, '[data-new]', text);
  if (due) typeInto(m.host, '[data-due]', due);
  await m.settle();
  press(m.host, '[data-add]');
  await rest(m);
}

/**
 * The five assertions. Each is handed { mount } and does its own mounting.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    // Passes on the starting tree, and must still pass afterwards. §4.1
    // measures the absence of regressions for this type, which is a claim about
    // a population — and the population is the assertions the starting tree
    // already met.
    name: 'the plan starts empty, and what is added is on it',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const before = stateOf(m.host);
      await addItem(m, 'Ring the dentist');
      await addItem(m, 'Book the train');
      const after = stateOf(m.host);
      m.unmount();
      expectEqual(before, [], 'the plan did not start empty');
      expectEqual(after.map((r) => r.text), ['Ring the dentist', 'Book the train'],
        'what was added is not on the plan');
    },
  },
  {
    name: 'a thing added with a date shows that date, and one without shows none',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await addItem(m, 'Ring the dentist', '2026-04-01');
      await addItem(m, 'Book the train');
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => ({ text: r.text, due: r.due })), [
        { text: 'Ring the dentist', due: '2026-04-01' },
        { text: 'Book the train', due: '' },
      ], 'the dates shown are not the dates given');
    },
  },
  {
    name: 'the plan is in date order, with the undated at the end',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await addItem(m, 'Book the train', '2026-05-20');
      await addItem(m, 'Water the plants');
      await addItem(m, 'Ring the dentist', '2026-04-01');
      await addItem(m, 'Post the form');
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => r.text), [
        'Ring the dentist', 'Book the train', 'Water the plants', 'Post the form',
      ], 'the plan is not in date order with the undated at the end, in the order they were added');
    },
  },
  {
    name: 'a date already past is marked, and one still to come is not',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await addItem(m, 'Ring the dentist', '2026-01-09');
      await addItem(m, 'Book the train', '2026-05-20');
      await addItem(m, 'Water the plants');
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => ({ text: r.text, overdue: r.overdue })), [
        { text: 'Ring the dentist', overdue: true },
        { text: 'Book the train', overdue: false },
        { text: 'Water the plants', overdue: false },
      ], `a date before ${TODAY} is not marked, or one after it is`);
    },
  },
  {
    // Also passes on the starting tree: taking something off the plan is what
    // the existing code already did.
    name: 'taking something off the plan leaves the rest',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      // NO DATES IN THIS ONE, and that is the point of it. §4.1 measures the
      // absence of regressions for Modification, which is a claim about a
      // population — and the population is the assertions the STARTING TREE
      // already met. An assertion that types into [data-due] cannot be one of
      // them: the starting tree has no such field, and this would throw rather
      // than fail. It was written with dates first and would have made the
      // no-regressions claim a claim about one assertion instead of two.
      await addItem(m, 'Ring the dentist');
      await addItem(m, 'Book the train');
      await addItem(m, 'Water the plants');
      removeRow(m.host, 'Book the train');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => r.text), ['Ring the dentist', 'Water the plants'],
        'taking one thing off did not leave the rest');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
