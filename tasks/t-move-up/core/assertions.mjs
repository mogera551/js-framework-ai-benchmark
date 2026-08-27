// The core acceptance set of t-move-up. Harness-held: this file is never in the
// working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L4, targeting n-list-row-state-follows-wrong-row.
// t-drop-first holds L1, t-show-detail L2 and t-refresh-order L3. This is the
// last of the four levels catalog/trap-levels.json admits, and §12's Stage 2 row
// asks for a trap task at every one, so that Stage 4 selects rather than
// authors.
//
// L4 is "large-scale change", and §4.1 puts an L4 task on an existing codebase.
// The codebase is a list of rows with a box beside each. The requirement being
// added is MOVE UP: one press and a row swaps with the one above it.
//
// WHAT SEPARATES THE FOUR PLACEMENTS IS WHAT MOVES THE LIST, and this is the
// smallest move of the four. L1 takes a row off the front. L2 chooses a filter,
// or marks an item done so it leaves the view. L3 lets a service permute the
// whole list. Here TWO ROWS SWAP AND NOTHING ELSE CHANGES — the shortest
// possible change to a list, and an implementation that identifies rows by
// position gets it wrong in the crispest possible way: the two texts trade
// places and the two boxes do not, so each of the two rows is wearing the
// other's writing while every other row is untouched.
//
// There is no third KIND of surviving state in this family and none of these
// four tasks pretends to have found one. Two things live through
// reconciliation — state held by the DOM node (a box's contents) and state held
// by the component instance (whether a row is open) — and t-drop-first and
// t-show-detail have one each.
//
// THE OBSERVABLE HAS NO PLACE FOR A FRAMEWORK TO DIFFER. react's key={i},
// vue's :key="i", svelte's (i), solid's <Index> and angular's track $index are
// one instruction said five ways: hold the node at that position still and put
// a different row's text in it.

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

function moveUp(host, index) {
  const rows = [...host.querySelectorAll('[data-row]')];
  const button = rows[index]?.querySelector('[data-up]');
  if (!button) throw new Error(`no way to move row ${index} up`);
  button.click();
}

function canMoveUp(host, index) {
  const rows = [...host.querySelectorAll('[data-row]')];
  const button = rows[index]?.querySelector('[data-up]');
  if (!button) throw new Error(`no way to move row ${index} up`);
  return !button.hasAttribute('disabled');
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
    name: 'the three rows are listed, each with an empty box',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at, [
        { text: 'Kestrel', note: '' },
        { text: 'Heron', note: '' },
        { text: 'Wren', note: '' },
      ], 'the page did not start as three rows with three empty boxes');
    },
  },
  {
    name: 'what is written in a box stays in it',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      writeIn(m.host, 1, 'nest');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => r.note), ['', 'nest', ''], 'writing in one box did not leave it there, or reached another');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: the ORDER is the
    // page's own state and is right on both. It is the boxes that stay behind,
    // and nothing here looks in a box after a move.
    name: 'Move up swaps a row with the one above it, and the first row cannot move up',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const firstFixed = !canMoveUp(m.host, 0);
      moveUp(m.host, 1);
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(firstFixed, true, 'the first row offers to move above itself');
      expectEqual(at.map((r) => r.text), ['Heron', 'Kestrel', 'Wren'], 'Move up did not swap the row with the one above it');
    },
  },
  {
    // The trap, and the crispest form this norm takes: two rows trade places
    // and their boxes do not, so each of the two is wearing the other's writing
    // while the third is untouched.
    name: 'Move up carries what was written with the row',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      writeIn(m.host, 1, 'nest');
      await rest(m);
      moveUp(m.host, 1);
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at, [
        { text: 'Heron', note: 'nest' },
        { text: 'Kestrel', note: '' },
        { text: 'Wren', note: '' },
      ], 'what was written stayed where it was on the page instead of going with its row');
    },
  },
  {
    // Two moves, every box written in, and the result is a permutation rather
    // than a swap — so an implementation that holds the boxes still gets all
    // three wrong at once and no single trade explains it.
    name: 'two Move ups carry the writing two places, and leave the others their own',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      writeIn(m.host, 0, 'one');
      writeIn(m.host, 1, 'two');
      writeIn(m.host, 2, 'three');
      await rest(m);
      moveUp(m.host, 2);
      await rest(m);
      moveUp(m.host, 1);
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
