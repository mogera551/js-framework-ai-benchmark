// The core acceptance set of t-add-to-top. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L1, targeting n-list-row-interaction-lost. It
// is the first task in this repository against that norm.
// catalog/trap-levels.json admits all four levels and says why L1 is the
// lowest: "List rendering is one of L1's own four examples, and the interaction
// the norm loses — focus in a row — needs nothing beyond it."
//
// THE MISTAKE HERE IS NOT THE ONE THE OTHER LIST NORM IS TRAPPED WITH, AND
// THAT IS DELIBERATE. n-list-row-state-follows-wrong-row is trapped four times
// over by identifying rows with their POSITION, which keeps the node still and
// hands it a different row: the state MOVES. This norm is "a change to a list
// discards interaction state a row was holding", and discarding is not moving.
// So the mistake trapped here is a row identity that is REBUILT WITH THE LIST:
// when a word is added, every row is given a NEW ID. Every row is therefore
// thrown away and made again, and the focus does not go to the wrong row — it
// goes NOWHERE, and the typed text goes with it. That is what a page does when
// it re-normalises its list after every edit.
//
// Using the position mistake here as well would make two placements one trial,
// which is exactly what §5.2-I's sensitivity argument reads them as not being.
//
// THE CHANGING PART IS ON THE ITEM AND NOT IN THE KEY EXPRESSION, AND THAT IS
// A MEASUREMENT. The control was first written as a key that mixed in the
// length of the list — key={`${word.id}-${words.length}`} and its four
// equivalents. It bit react, vue, svelte and solid. It did NOT bite angular:
// angular computes the track key for the views it already has by calling the
// track expression again, against CURRENT component state, so both sides of the
// comparison read length 4 and nothing is rebuilt. The mistake was unreachable
// from the key expression. An id stored on the item cannot be recomputed, and
// re-issuing the ids is one line — the same line — in all five.
//
// Solid needs no key at all: <For> is keyed on the item's own reference, and
// re-issuing the ids builds new objects, so a row is a new row for the same
// reason it is in the other four.
//
// THE OBSERVABLE HAS NO PLACE FOR A FRAMEWORK TO DIFFER. Adding to the FRONT of
// a keyed list inserts a node and moves nothing, in all five, so a correct
// implementation never disturbs the row that was being used. Nothing here turns
// on when a framework flushes.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  const active = host.ownerDocument.activeElement;
  return [...host.querySelectorAll('[data-row]')].map((r) => {
    const field = r.querySelector('[data-note]');
    return {
      word: r.querySelector('[data-word]')?.textContent?.trim() ?? null,
      note: field?.value ?? null,
      focused: field !== null && field === active,
    };
  });
}

function fieldOn(host, word) {
  const row = [...host.querySelectorAll('[data-row]')]
    .find((r) => r.querySelector('[data-word]')?.textContent?.trim() === word);
  const field = row?.querySelector('[data-note]');
  if (!field) throw new Error(`no field on the row for ${word}`);
  return field;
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
 * The five assertions. Each is handed { mount } and does its own mounting, so
 * one failing assertion cannot leave state behind that decides another.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'the three words are listed, each with an empty field',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => ({ word: r.word, note: r.note })), [
        { word: 'Alpha', note: '' },
        { word: 'Beta', note: '' },
        { word: 'Gamma', note: '' },
      ], 'the page did not start as three words with three empty fields');
    },
  },
  {
    name: 'Add to top puts a new word at the front and leaves the rest in order',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-add]');
      await rest(m);
      press(m.host, '[data-add]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => r.word), ['New 2', 'New 1', 'Alpha', 'Beta', 'Gamma'],
        'Add to top did not put each new word at the front with the rest behind it');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: nothing about the
    // list has changed, so nothing has been rebuilt. What is written stays, and
    // the field keeps the focus, because no reconciliation has happened at all.
    name: 'a field can be used: it takes the focus and holds what is typed',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const field = fieldOn(m.host, 'Beta');
      field.focus();
      writeInto(field, 'wren');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => ({ note: r.note, focused: r.focused })), [
        { note: '', focused: false },
        { note: 'wren', focused: true },
        { note: '', focused: false },
      ], 'the field did not take the focus, or did not hold what was typed');
    },
  },
  {
    // The trap. Adding a word at the front is a change to the list, and an
    // implementation whose row identity is rebuilt with the list throws every
    // row away — including the one being used.
    name: 'the field that had the focus still has it after Add to top',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      fieldOn(m.host, 'Beta').focus();
      await rest(m);
      press(m.host, '[data-add]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => ({ word: r.word, focused: r.focused })), [
        { word: 'New 1', focused: false },
        { word: 'Alpha', focused: false },
        { word: 'Beta', focused: true },
        { word: 'Gamma', focused: false },
      ], 'the row that was being used lost the focus when a word was added above it');
    },
  },
  {
    // The other half of what a row was holding. The focus is where a reader's
    // attention is; the typed text is what they have not submitted yet. An
    // implementation that rebuilds the row loses both at once, and losing the
    // text is the one a reader would notice.
    name: 'the text typed into a field is still there after Add to top',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      writeInto(fieldOn(m.host, 'Beta'), 'wren');
      await rest(m);
      press(m.host, '[data-add]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => ({ word: r.word, note: r.note })), [
        { word: 'New 1', note: '' },
        { word: 'Alpha', note: '' },
        { word: 'Beta', note: 'wren' },
        { word: 'Gamma', note: '' },
      ], 'what had been typed and not submitted was thrown away when a word was added above it');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
