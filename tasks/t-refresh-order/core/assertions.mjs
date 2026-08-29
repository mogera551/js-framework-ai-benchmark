// The core acceptance set of t-refresh-order. Harness-held: this file is never
// in the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L3, targeting n-list-row-state-follows-wrong-row.
// t-drop-first holds L1 and t-show-detail L2. catalog/trap-levels.json admits
// all four levels, and §12's Stage 2 row asks for a trap task at every one, so
// that Stage 4 selects rather than authors.
//
// L3 is "production features", and §4.1 names API communication among them.
// The list is not the page's to arrange: it arrives from a service, and the
// service sends it back in a DIFFERENT ORDER each time it is asked.
//
// TWO THINGS LIVE THROUGH RECONCILIATION AND THIS NORM REACHES BOTH — state
// held by the DOM node (t-drop-first: the contents of a box) and state held by
// the component instance (t-show-detail: whether a row is open). There is no
// third kind, and this file does not pretend to have found one. What separates
// this placement is WHAT MOVES THE LIST: at L1 a row is taken off the front, at
// L2 a filter is chosen or an item leaves the view, and here THE WHOLE LIST IS
// PERMUTED by something outside the page. A permutation is the sharpest of the
// three: a removal shifts everything below it by one and can be mistaken for an
// off-by-one, while a permutation sends the writing to three different wrong
// places at once and no shift explains it.
//
// THE OBSERVABLE HAS NO PLACE FOR A FRAMEWORK TO DIFFER. react's key={i},
// vue's :key="i", svelte's (i), solid's <Index> and angular's track $index are
// one instruction said five ways: hold the node at that position still and put
// a different row's text in it. Nothing here turns on when a framework flushes.
//
// The service is asked which round it is being asked for rather than counting
// for itself, so what a mount sees does not depend on what was mounted before
// it. A service with its own counter made an earlier task in this repository
// answer differently depending on assertion order.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return [...host.querySelectorAll('[data-row]')].map((r) => ({
    text: r.querySelector('[data-text]')?.textContent?.trim() ?? null,
    note: r.querySelector('[data-note]')?.value ?? null,
  }));
}

function writeIn(host, index, text) {
  const rows = [...host.querySelectorAll('[data-row]')];
  const field = rows[index]?.querySelector('[data-note]');
  if (!field) throw new Error(`no box on row ${index}`);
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

/** Settle past the service's own 10ms and past whatever the framework does. */
async function rest(m) {
  for (let i = 0; i < 8; i++) {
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
    name: 'the rows arrive from the service, in its order, with empty boxes',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at, [
        { text: 'Kestrel', note: '' },
        { text: 'Heron', note: '' },
        { text: 'Wren', note: '' },
      ], 'the page did not start as the three rows the service sends first');
    },
  },
  {
    name: 'what is written in a box stays in it',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      writeIn(m.host, 1, 'nest');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => r.note), ['', 'nest', ''], 'writing in one box did not leave it there, or reached another');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: the ORDER comes
    // from the service and is right on both. It is the boxes that stay behind,
    // and nothing here looks in a box after a refresh.
    name: 'Refresh brings the rows back in the order the service sends next',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      press(m.host, '[data-refresh]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => r.text), ['Wren', 'Kestrel', 'Heron'], 'Refresh did not bring the rows back in the order the service sent');
    },
  },
  {
    // The trap. Heron is second before the refresh and last after it. An
    // implementation that identifies rows by position holds the box still and
    // hands it to whatever ends up second.
    name: 'after a Refresh, what was written beside a row is still beside it',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      writeIn(m.host, 1, 'nest');
      await rest(m);
      press(m.host, '[data-refresh]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at, [
        { text: 'Wren', note: '' },
        { text: 'Kestrel', note: '' },
        { text: 'Heron', note: 'nest' },
      ], 'what was written moved to a row it was not written beside');
    },
  },
  {
    // The same fault where no shift can explain it. Every box is written in and
    // the refresh is a PERMUTATION, not a removal: an implementation that holds
    // the boxes still sends all three pieces of writing to a different wrong
    // row at once.
    name: 'with every box written in, a Refresh leaves each row its own',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      writeIn(m.host, 0, 'one');
      writeIn(m.host, 1, 'two');
      writeIn(m.host, 2, 'three');
      await rest(m);
      press(m.host, '[data-refresh]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at, [
        { text: 'Wren', note: 'three' },
        { text: 'Kestrel', note: 'one' },
        { text: 'Heron', note: 'two' },
      ], 'the writing stayed where it was on the page instead of going with its row');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
