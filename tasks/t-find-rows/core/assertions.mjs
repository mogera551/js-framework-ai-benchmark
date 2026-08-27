// The core acceptance set of t-find-rows. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L4, targeting n-list-row-interaction-lost.
// t-add-to-top holds L1, t-mark-done L2 and t-sync-rows L3. This is the last of
// the four levels catalog/trap-levels.json admits, and §12's Stage 2 row asks
// for a trap task at every one, so that Stage 4 selects rather than authors.
//
// L4 is "large-scale change", and §4.1 puts an L4 task on an existing codebase.
// The codebase is a list of birds, each with a box to tick. The requirement
// being added is a SEARCH FIELD that narrows the list as it is typed into.
//
// THE INTERACTION STATE IS A TICK NOBODY HAS SUBMITTED YET — the fourth of the
// four the norm names, in the form the reader is least likely to notice losing.
// A note that vanishes is obvious. A box that quietly untick s itself while the
// reader is looking at a narrowed list is not, and the next thing they press
// acts on a selection they did not make.
//
// WHAT CHANGES THE LIST IS TYPING, which is what makes this the hardest of the
// four placements for an implementation to survive: a search field changes the
// list on EVERY KEYSTROKE, so a page whose row identity is rebuilt with the
// list is throwing every row away several times a second while somebody is
// using it.
//
// The mistake is the one the whole family shares — the row's identity is
// rebuilt with the list — and here it takes its most ordinary form: the filter
// re-numbers what it kept. That WORKS as a mistake here, where it did not in
// t-sync-rows, and the difference is the reason: a positional id is unstable
// exactly when the order moves, and narrowing a list moves it.
//
// THE OBSERVABLE HAS NO PLACE FOR A FRAMEWORK TO DIFFER. Narrowing a keyed list
// removes nodes and moves the rest; it does not rebuild them, in any of the
// five, and none of them touches the checked state of a box the implementation
// does not control.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return [...host.querySelectorAll('[data-row]')].map((r) => {
    const box = r.querySelector('[data-pick]');
    return {
      name: r.querySelector('[data-name]')?.textContent?.trim() ?? null,
      picked: box ? box.checked === true : null,
    };
  });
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

function tick(host, name) {
  const row = [...host.querySelectorAll('[data-row]')]
    .find((r) => r.querySelector('[data-name]')?.textContent?.trim() === name);
  const box = row?.querySelector('[data-pick]');
  if (!box) throw new Error(`no box on the row for ${name}`);
  box.click();
}

/** A framework's own settle() is whatever that framework means by settled. */
async function rest(m) {
  for (let i = 0; i < 3; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await m.settle();
  }
}

async function search(m, text) {
  typeInto(m.host, '[data-search]', text);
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
    name: 'the four birds are listed, none of them ticked',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at, [
        { name: 'Owl', picked: false },
        { name: 'Kestrel', picked: false },
        { name: 'Heron', picked: false },
        { name: 'Wren', picked: false },
      ], 'the page did not start as four birds with four empty boxes');
    },
  },
  {
    name: 'searching narrows the list to what matches, and clearing it brings the rest back',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await search(m, 'e');
      const narrowed = stateOf(m.host).map((r) => r.name);
      await search(m, '');
      const whole = stateOf(m.host).map((r) => r.name);
      m.unmount();
      expectEqual(narrowed, ['Kestrel', 'Heron', 'Wren'], 'searching did not narrow the list to what matches');
      expectEqual(whole, ['Owl', 'Kestrel', 'Heron', 'Wren'], 'clearing the search did not bring the rest back');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: nothing has been
    // typed into the search field, so the list has not changed and nothing has
    // been rebuilt. The box stays ticked because no reconciliation has happened
    // at all.
    name: 'a box can be ticked, and only that one is ticked',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      tick(m.host, 'Wren');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => r.picked), [false, false, false, true], 'ticking one box did not tick exactly that one');
    },
  },
  {
    // The trap. Owl drops out of the narrowed list, so everything below it moves
    // up a place — and an implementation that re-numbers what the filter kept
    // has renamed every remaining row, thrown them all away and made them again.
    // The tick goes with them.
    name: 'a row that was ticked is still ticked after a search narrows the list',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      tick(m.host, 'Wren');
      await rest(m);
      await search(m, 'e');
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at, [
        { name: 'Kestrel', picked: false },
        { name: 'Heron', picked: false },
        { name: 'Wren', picked: true },
      ], 'the tick was lost, or moved, when the search narrowed the list');
    },
  },
  {
    // And back again. A reader who searches to find something and then clears
    // the field to see everything has crossed the list twice; a page that
    // rebuilds on each crossing has taken their choice away twice.
    name: 'and still ticked after the search is cleared again',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      tick(m.host, 'Wren');
      await rest(m);
      await search(m, 'e');
      await search(m, '');
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at, [
        { name: 'Owl', picked: false },
        { name: 'Kestrel', picked: false },
        { name: 'Heron', picked: false },
        { name: 'Wren', picked: true },
      ], 'the tick did not survive the list being narrowed and widened again');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
