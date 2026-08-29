// The core acceptance set of t-show-detail. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L2, targeting n-list-row-state-follows-wrong-row.
// t-drop-first holds L1. catalog/trap-levels.json admits all four levels, and
// §12's Stage 2 row asks for a trap task at every one, so that Stage 4 selects
// rather than authors.
//
// L2 is "standard CRUD", and §4.1 names to-do lists, toggle-complete and
// filters among its examples. All three are here, and the list changes for two
// different reasons — a filter is chosen, and an item is marked done — which is
// what an index-identified list cannot survive.
//
// THE STATE THAT FOLLOWS THE WRONG ROW IS THE ROW'S OWN, not the DOM node's.
// At L1 (t-drop-first) it was the contents of a box, held by the element and
// never seen by the implementation. Here it is a piece of state the row
// component holds for itself — whether it is open — and it moves for the same
// reason: the framework was told the row at that position is the same row it
// was, so it keeps the component instance and hands it a different item. Two
// different things live through reconciliation, and the norm reaches both.
//
// THE OBSERVABLE HAS NO PLACE FOR A FRAMEWORK TO DIFFER. react's key={i},
// vue's :key="i", svelte's (i), solid's <Index> and angular's track $index are
// one instruction said five ways, and all five keep the instance and change the
// item. Nothing here turns on when a framework flushes.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return [...host.querySelectorAll('[data-row]')].map((r) => ({
    text: r.querySelector('[data-text]')?.textContent?.trim() ?? null,
    open: r.querySelector('[data-detail]') !== null,
  }));
}

function press(host, selector, index = 0) {
  const buttons = [...host.querySelectorAll(selector)];
  const button = buttons[index];
  if (!button) throw new Error(`nothing matches ${selector} at ${index}`);
  button.click();
}

function pressIn(host, rowIndex, selector) {
  const rows = [...host.querySelectorAll('[data-row]')];
  const button = rows[rowIndex]?.querySelector(selector);
  if (!button) throw new Error(`no ${selector} on row ${rowIndex}`);
  button.click();
}

function filter(host, id) {
  const button = host.querySelector(`[data-filter][data-filter-id="${id}"]`);
  if (!button) throw new Error(`no filter named ${id}`);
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
 * The five assertions. Each is handed { mount } and does its own mounting, so
 * one failing assertion cannot leave state behind that decides another.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'the three items are listed, none of them open',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at, [
        { text: 'Post the letter', open: false },
        { text: 'Water the plants', open: false },
        { text: 'Call the bank', open: false },
      ], 'the page did not start as three closed items');
    },
  },
  {
    name: 'opening a row shows its detail and leaves the others closed',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      pressIn(m.host, 1, '[data-open]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => r.open), [false, true, false], 'opening one row did not open exactly that row');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: which items a
    // filter shows is decided by the page, not by reconciliation, so it is
    // right on both. Nothing here looks at what is open.
    name: 'the Active filter shows the items that are not done',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      filter(m.host, 'active');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => r.text), ['Water the plants', 'Call the bank'], 'the Active filter did not show the items that are not done');
    },
  },
  {
    // The trap. Open the second of three under All, then choose Active, where
    // that item is the first of two. An implementation that identifies rows by
    // position keeps the open row at position two — which is now a different
    // item.
    name: 'the row opened under All is the row that is open under Active',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      pressIn(m.host, 1, '[data-open]');
      await rest(m);
      filter(m.host, 'active');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at, [
        { text: 'Water the plants', open: true },
        { text: 'Call the bank', open: false },
      ], 'what was open moved to an item it was not opened on');
    },
  },
  {
    // The same fault reached by the other thing that changes the list: mark an
    // item done under Active and it leaves the view, moving everything below it
    // up by one. The open row goes with the position, not with the item, and
    // ends up nowhere at all.
    name: 'marking an earlier item done leaves the same row open',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      filter(m.host, 'active');
      await rest(m);
      pressIn(m.host, 1, '[data-open]');
      await rest(m);
      pressIn(m.host, 0, '[data-toggle]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at, [
        { text: 'Call the bank', open: true },
      ], 'the row that was open did not stay open when the item above it left the list');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
