// The core acceptance set of t-mark-done. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L2, targeting n-list-row-interaction-lost.
// t-add-to-top holds L1. catalog/trap-levels.json admits all four levels, and
// §12's Stage 2 row asks for a trap task at every one, so that Stage 4 selects
// rather than authors.
//
// L2 is "standard CRUD", and §4.1 names to-do lists and toggle-complete among
// its examples. What changes the list here is not a row being added: it is an
// item being marked done, which sends it to the end and moves everything below
// it up. The reader is not touching the row that changed.
//
// THE INTERACTION STATE IS WHERE THE CURSOR IS, which is the third of the four
// things the norm names — "focus, scroll position, a text selection, or text
// typed but not yet submitted". t-add-to-top at L1 takes the first and the
// fourth. This one takes the text and the CARET INSIDE IT: a reader who was
// half-way through a word has not only lost the word, they have lost their
// place in it, and a page that restored the text but not the caret would still
// have interrupted them.
//
// The mistake is the same one L1 traps, said where L2 says it: when the list
// changes, every row is given a NEW ID, so every row is thrown away and made
// again. That is the mistake this norm IS. What varies across its four
// placements is what changes the list and which of the four kinds of
// interaction state is being held when it does — not the mistake, which has
// only one shape.
//
// THE OBSERVABLE HAS NO PLACE FOR A FRAMEWORK TO DIFFER. A keyed list that
// re-sorts moves nodes and touches neither the value nor the selection of an
// input the implementation does not control, in all five.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return [...host.querySelectorAll('[data-row]')].map((r) => {
    const field = r.querySelector('[data-note]');
    return {
      text: r.querySelector('[data-text]')?.textContent?.trim() ?? null,
      done: r.querySelector('[data-toggle]')?.textContent?.trim() === 'Undo',
      note: field?.value ?? null,
      caret: field ? field.selectionStart : null,
    };
  });
}

function rowFor(host, text) {
  const row = [...host.querySelectorAll('[data-row]')]
    .find((r) => r.querySelector('[data-text]')?.textContent?.trim() === text);
  if (!row) throw new Error(`no row for ${text}`);
  return row;
}

function writeInto(field, text) {
  const setValue = Object.getOwnPropertyDescriptor(
    field.ownerDocument.defaultView.HTMLInputElement.prototype,
    'value',
  ).set;
  setValue.call(field, text);
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
}

function toggle(host, text) {
  const button = rowFor(host, text).querySelector('[data-toggle]');
  if (!button) throw new Error(`no toggle on the row for ${text}`);
  button.click();
}

/** A framework's own settle() is whatever that framework means by settled. */
async function rest(m) {
  for (let i = 0; i < 3; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await m.settle();
  }
}

/** Someone typing, and stopping in the middle of what they typed. */
function typeAndStopAt(host, text, typed, at) {
  const field = rowFor(host, text).querySelector('[data-note]');
  if (!field) throw new Error(`no field on the row for ${text}`);
  field.focus();
  writeInto(field, typed);
  field.setSelectionRange(at, at);
  return field;
}

/**
 * The five assertions. Each is handed { mount } and does its own mounting, so
 * one failing assertion cannot leave state behind that decides another.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'the three items are listed, none done, each with an empty note',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => ({ text: r.text, done: r.done, note: r.note })), [
        { text: 'Alpha', done: false, note: '' },
        { text: 'Beta', done: false, note: '' },
        { text: 'Gamma', done: false, note: '' },
      ], 'the page did not start as three items with three empty notes');
    },
  },
  {
    name: 'marking an item done sends it to the end and closes the gap',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      toggle(m.host, 'Beta');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => ({ text: r.text, done: r.done })), [
        { text: 'Alpha', done: false },
        { text: 'Gamma', done: false },
        { text: 'Beta', done: true },
      ], 'marking an item done did not send it to the end with the rest closing up');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: nothing about the
    // list has changed, so nothing has been rebuilt. The note holds what was
    // typed and the caret is where it was put, because no reconciliation has
    // happened at all.
    name: 'a note holds what is typed, and the caret stays where it is put',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeAndStopAt(m.host, 'Gamma', 'ordered', 3);
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => ({ note: r.note, caret: r.caret })), [
        { note: '', caret: 0 },
        { note: '', caret: 0 },
        { note: 'ordered', caret: 3 },
      ], 'the note did not hold what was typed, or the caret did not stay where it was put');
    },
  },
  {
    // The trap. Someone is writing a note on Gamma when another item is marked
    // done. Gamma is not the item that changed — it only moves up because the
    // one above it left — and an implementation whose row identity is rebuilt
    // with the list throws Gamma's row away along with everything else.
    name: 'marking another item done leaves the note being written where it was',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeAndStopAt(m.host, 'Gamma', 'ordered', 3);
      await rest(m);
      toggle(m.host, 'Beta');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => ({ text: r.text, note: r.note })), [
        { text: 'Alpha', note: '' },
        { text: 'Gamma', note: 'ordered' },
        { text: 'Beta', note: '' },
      ], 'the note being written was thrown away when another item was marked done');
    },
  },
  {
    // The half a page could get wrong while getting the text right. Restoring
    // what was typed and not where the reader had stopped in it still
    // interrupts them: the caret goes to one end and the next keystroke lands
    // in the wrong place.
    name: 'and the caret is still where the reader left it',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeAndStopAt(m.host, 'Gamma', 'ordered', 3);
      await rest(m);
      toggle(m.host, 'Beta');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      const gamma = at.find((r) => r.text === 'Gamma');
      expectEqual(gamma?.caret ?? null, 3, 'the reader lost their place in what they were writing');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
