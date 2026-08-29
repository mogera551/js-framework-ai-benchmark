// The core acceptance set of t-drop-first. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L1, targeting n-list-row-state-follows-wrong-row.
// It is the first task in this repository against that norm.
// catalog/trap-levels.json admits all four levels for it, and §12's Stage 2 row
// asks for a trap task at every one, so that Stage 4 selects rather than
// authors.
//
// L1 is "minimal build", and §4.1 names list rendering and input echo among
// its examples. This is both and nothing else: three words, a box beside each,
// and a button that takes the first word off.
//
// THE STATE THAT FOLLOWS THE WRONG ROW IS NOT THE PAGE'S STATE. It is the
// BOX'S, held by the DOM node and not by the implementation, which is why no
// amount of care about the page's own values prevents it. An implementation
// that tells the framework the rows are identified by their POSITION says that
// the second box is still the second box after the first word goes — and the
// framework, correctly, keeps that box where it is and changes the word beside
// it. What was written beside Beta ends up beside Gamma.
//
// THE OBSERVABLE HAS NO PLACE FOR A FRAMEWORK TO DIFFER, and this one is not a
// claim about scheduling: every framework on the panel reuses the node it was
// told is the same node. react's key={i}, vue's :key="i", svelte's (i),
// solid's <Index>, and angular's track $index are the same instruction said
// five ways, and all five obey it.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return [...host.querySelectorAll('[data-row]')].map((r) => ({
    word: r.querySelector('[data-word]')?.textContent?.trim() ?? null,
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
    name: 'the three words are on the page, each with an empty box',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at, [
        { word: 'Alpha', note: '' },
        { word: 'Beta', note: '' },
        { word: 'Gamma', note: '' },
      ], 'the page did not start as three words with three empty boxes');
    },
  },
  {
    name: 'what is written in a box stays in it',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      writeIn(m.host, 1, 'hello');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => r.note), ['', 'hello', ''], 'writing in one box did not leave it there, or reached another');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: the WORDS are
    // right on both. It is the boxes that move, and nothing here looks at them.
    name: 'Drop first takes the first word off and leaves the rest in order',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-drop]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => r.word), ['Beta', 'Gamma'], 'Drop first did not leave the rest of the words in order');
    },
  },
  {
    // The trap. What was written beside Beta must still be beside Beta.
    name: 'after Drop first, what was written beside a word is still beside it',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      writeIn(m.host, 1, 'hello');
      await rest(m);
      press(m.host, '[data-drop]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at, [
        { word: 'Beta', note: 'hello' },
        { word: 'Gamma', note: '' },
      ], 'what was written moved to a word it was not written beside');
    },
  },
  {
    // The same fault said where it cannot be an empty-box coincidence: with
    // every box written in, an implementation that identifies rows by position
    // shifts all of them by one and every word ends up with a neighbour's
    // writing.
    name: 'with every box written in, Drop first leaves each word its own',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      writeIn(m.host, 0, 'one');
      writeIn(m.host, 1, 'two');
      writeIn(m.host, 2, 'three');
      await rest(m);
      press(m.host, '[data-drop]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at, [
        { word: 'Beta', note: 'two' },
        { word: 'Gamma', note: 'three' },
      ], 'the writing shifted along the list instead of staying with its word');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
