// The core acceptance set of t-stock-list. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5-c's fourth constraint — cross-framework
// equivalence of the split — applies to this task in full: it is one of the
// framework-independent scored tasks, not a trap.
//
// Migration at L2. §4.1's Migration is "Rewrite old-version API code to the
// current version", and its L2 is "To-do list, edit / delete / toggle-complete,
// filters, input validation" — which is this list: added to, renamed, deleted
// from, toggled, filtered, and refusing what is not worth adding.
//
// WHAT THIS FILE CANNOT MEASURE, AND WHY THAT IS RIGHT. Migration does not
// change behaviour. The page works before and after; what changes is which
// version of the framework's API it is written against. So EVERY ASSERTION HERE
// PASSES ON THE STARTING TREE, and that is not a defect in the assertions — it
// is what a migration is. §5.2-T measures this type through two views, and the
// one that reads whether the migration happened is the CODE VERSION-MIXING
// RATE: "the share of Migration runs whose final artifact mixes syntax or APIs
// from a version other than the current one, decided against the version_tag
// carried by the task's gold document set (§4.5-f)". That instrument is not
// this file, and §12 fixes gold document sets at Stage 3.
//
// What this file therefore is: the other view. §5.2-T's MIGRATION SUCCESS RATE
// is "the share of Migration runs whose run.end.status is green", and green is
// what these five assertions decide. A migration that arrives at the current
// API and breaks the page is not a success, and this is what says so.
//
// THE LOGIC IS FRAMEWORK-FREE, IN src/lib/stock.ts, for the reason
// tasks/t-tally-board records — and here it carries a second meaning: the
// module is the part a migration does NOT touch. What moves between the two
// versions is the component, which is where a framework's API lives.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return [...host.querySelectorAll('[data-row]')].map((r) => ({
    name: r.querySelector('[data-name]')?.textContent?.trim() ?? null,
    count: r.querySelector('[data-count]')?.textContent?.trim() ?? null,
    inStock: r.querySelector('[data-in-stock]') !== null,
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

function pressOnRow(host, name, selector) {
  const row = [...host.querySelectorAll('[data-row]')]
    .find((r) => r.querySelector('[data-name]')?.textContent?.trim() === name);
  const button = row?.querySelector(selector);
  if (!button) throw new Error(`no ${selector} on a row named ${name}`);
  button.click();
}

/** A framework's own settle() is whatever that framework means by settled. */
async function rest(m) {
  for (let i = 0; i < 3; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await m.settle();
  }
}

async function addItem(m, name, count) {
  typeInto(m.host, '[data-new-name]', name);
  typeInto(m.host, '[data-new-count]', String(count));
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
    name: 'the list starts empty, and what is added is on it with its count',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const before = stateOf(m.host);
      await addItem(m, 'Bolts', 12);
      await addItem(m, 'Washers', 40);
      const after = stateOf(m.host);
      m.unmount();
      expectEqual(before, [], 'the list did not start empty');
      expectEqual(after, [
        { name: 'Bolts', count: '12', inStock: true },
        { name: 'Washers', count: '40', inStock: true },
      ], 'what was added is not on the list, in the order it was added');
    },
  },
  {
    // §4.1's L2 names input validation among the things this level is.
    name: 'a name of nothing but spaces adds nothing, and so does a count below zero',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await addItem(m, 'Bolts', 12);
      await addItem(m, '   ', 5);
      await addItem(m, 'Washers', -1);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => r.name), ['Bolts'],
        'a name of spaces or a count below zero was added anyway');
    },
  },
  {
    name: 'renaming one row changes that row and no other',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await addItem(m, 'Bolts', 12);
      await addItem(m, 'Washers', 40);
      await addItem(m, 'Nuts', 7);
      typeInto(m.host, '[data-new-name]', 'Hex bolts');
      await m.settle();
      pressOnRow(m.host, 'Bolts', '[data-rename]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => r.name), ['Hex bolts', 'Washers', 'Nuts'],
        'renaming one row did not change that row alone');
      expectEqual(at.map((r) => r.count), ['12', '40', '7'],
        'renaming a row disturbed the counts');
    },
  },
  {
    name: 'a row can be marked out of stock and back, and taking one off leaves the rest',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await addItem(m, 'Bolts', 12);
      await addItem(m, 'Washers', 40);
      await addItem(m, 'Nuts', 7);
      pressOnRow(m.host, 'Washers', '[data-toggle]');
      await rest(m);
      const marked = stateOf(m.host);
      pressOnRow(m.host, 'Washers', '[data-toggle]');
      await rest(m);
      const back = stateOf(m.host);
      pressOnRow(m.host, 'Washers', '[data-remove]');
      await rest(m);
      const gone = stateOf(m.host);
      m.unmount();
      expectEqual(marked.map((r) => r.inStock), [true, false, true],
        'marking one row out of stock did not mark that row alone');
      expectEqual(back.map((r) => r.inStock), [true, true, true],
        'marking it back did not put it back');
      expectEqual(gone.map((r) => r.name), ['Bolts', 'Nuts'],
        'taking one row off did not leave the rest');
    },
  },
  {
    // The filter shows a view of the list. What it must not do is BE the list:
    // filtering to one thing and back has to give everything back, which is the
    // failure a filter that edits what it filters produces.
    name: 'the filter shows only what it names, and the list is whole again when it is cleared',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await addItem(m, 'Bolts', 12);
      await addItem(m, 'Washers', 40);
      await addItem(m, 'Nuts', 7);
      pressOnRow(m.host, 'Washers', '[data-toggle]');
      await rest(m);

      press(m.host, '[data-filter-out]');
      await rest(m);
      const out = stateOf(m.host);

      press(m.host, '[data-filter-in]');
      await rest(m);
      const inStock = stateOf(m.host);

      press(m.host, '[data-filter-all]');
      await rest(m);
      const all = stateOf(m.host);
      m.unmount();

      expectEqual(out.map((r) => r.name), ['Washers'], 'the out-of-stock filter did not show what it names');
      expectEqual(inStock.map((r) => r.name), ['Bolts', 'Nuts'], 'the in-stock filter did not show what it names');
      expectEqual(all.map((r) => r.name), ['Bolts', 'Washers', 'Nuts'],
        'clearing the filter did not give the whole list back');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
