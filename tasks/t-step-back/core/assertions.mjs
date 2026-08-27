// The core acceptance set of t-step-back. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L4, targeting n-partial-state-observed.
// t-history-list holds L2 and t-loaded-count L3. This is the last of the three
// levels catalog/trap-levels.json admits for this norm — it does not admit L1 —
// and §12's Stage 2 row asks for a trap task at every one it does, so that
// Stage 4 selects rather than authors.
//
// L4 is "large-scale change", and §4.1 puts an L4 task on an existing codebase.
// The codebase is a list of words with a running total of their letters. The
// requirement being added is STEP BACK: return the page to the state it was in
// before the last change.
//
// WHAT READS THE TORN STATE IS DIFFERENT AT EVERY ONE OF THE THREE LEVELS, and
// that is what makes them three placements rather than one task told three
// times:
//
//   L2  t-history-list — the page keeps a record of every state it has shown,
//       and an assertion READS THE RECORD. Nothing else can: a state that
//       lasted one render is gone by the time a settled page is looked at.
//   L3  t-loaded-count — the page's own note reads the torn state once, when
//       loading finishes, and keeps what it read. The assertion reads the note.
//   L4  here — the torn state is not read at all. IT IS RETURNED TO. Step back
//       walks the page into a state it was never meant to be in, and leaves it
//       there. Every assertion below reads the page and nothing else.
//
// So the assertions here never look at a record, and the failure is not a
// diagnostic that happens to be wrong: it is a list of one word under a total
// of zero, sitting on the page after an ordinary press.
//
// A STACK THAT RECORDS EVERY STATE IS STILL WHAT MAKES IT POSSIBLE, and that is
// not a coincidence to hide — a state that lasted one render has to have been
// written down by SOMETHING for anything later to reach it. What changes across
// the three levels is who wrote it down and what the wrongness looks like on
// the page, not that something did.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return {
    rows: [...host.querySelectorAll('[data-row]')].map((r) => r.textContent.trim()),
    total: Number(host.querySelector('[data-total]')?.textContent?.trim() ?? 'NaN'),
    canStepBack: !host.querySelector('[data-back]')?.hasAttribute('disabled'),
  };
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

/**
 * Settle far enough that a write deferred to a later task has landed and been
 * rendered. A framework's own settle() is whatever that framework means by
 * settled, and vue's nextTick is a microtask — the lesson §135 paid for — so
 * macrotasks are yielded too.
 */
async function rest(m) {
  for (let i = 0; i < 4; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await m.settle();
  }
}

async function addWord(m, word) {
  typeInto(m.host, '[data-new]', word);
  await m.settle();
  press(m.host, '[data-add]');
  await rest(m);
}

async function stepBack(m) {
  press(m.host, '[data-back]');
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
    name: 'Add puts a word on the list and the total follows',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const before = stateOf(m.host);
      await addWord(m, 'Apple');
      const after = stateOf(m.host);
      m.unmount();
      expectEqual(before.rows, [], 'the list did not start empty');
      expectEqual(before.total, 0, 'the total did not start at zero');
      expectEqual(after.rows, ['Apple'], 'the word that was added is not on the list');
      expectEqual(after.total, 5, 'the total is not the letters of what is on the list');
    },
  },
  {
    name: 'adding twice leaves both words and the letters of both',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await addWord(m, 'Apple');
      await addWord(m, 'Fig');
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.rows, ['Apple', 'Fig'], 'the words are not the ones that were added');
      expectEqual(at.total, 8, 'the total is not the letters of what is on the list');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: nothing has been
    // done yet, so nothing has been written down yet either, and there is
    // nothing to step back to whichever way the page keeps its record.
    name: 'there is nothing to step back to before anything has been added',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.canStepBack, false, 'the page offers to step back to a state it has never been in');
    },
  },
  {
    // The trap. An implementation whose total lands after its list has been in
    // a state with the word on the list and the total still at zero — for one
    // render — and stepping back returns to it. The page is then a word long
    // and nothing in letters, and STAYS THAT WAY.
    name: 'stepping back after one Add leaves the page as it was before it',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await addWord(m, 'Apple');
      await stepBack(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.rows, [], 'stepping back did not take the word off the list');
      expectEqual(at.total, 0, 'stepping back did not take the total back with the list');
    },
  },
  {
    // The same fault reached where it cannot be an empty-page special case:
    // two presses of Step back after two Adds do not even get past the first
    // Add, because half the states written down are states the page was never
    // meant to be in and each press spends itself on one.
    name: 'stepping back twice after two Adds leaves the page as it started',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await addWord(m, 'Apple');
      await addWord(m, 'Fig');
      await stepBack(m);
      await stepBack(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.rows, [], 'two steps back did not undo two Adds');
      expectEqual(at.total, 0, 'two steps back did not take the total back with the list');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
