// The core acceptance set of t-take-back. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5-c's fourth constraint — cross-framework
// equivalence of the split — applies to this task in full: it is one of the
// framework-independent scored tasks, not a trap.
//
// Modification at L4. §4.1's Modification is "Add features or change
// specifications in existing code; the absence of regressions is additionally
// measured", and its L4 is "Large-scale change — adding requirements to an
// existing codebase, replacing old APIs, performance work, version upgrades".
// The existing code is a board of cards that can be added to, renamed, taken
// off and turned over. The requirement being added is UNDO.
//
// WHY UNDO IS THE L4 ONE. tasks/t-due-dates adds dates: a field, an order and a
// mark, all of which can be bolted onto the side of what is there. Undo cannot.
// It is a claim about EVERY change the page can make, so a page that has three
// ways to change the board and adds a fourth without routing it through the
// history is a page whose undo is wrong in a way no single feature test would
// find. That is what makes it a change of scale rather than a change of size:
// the existing code has to be re-shaped, not extended.
//
// THE ABSENCE OF REGRESSIONS IS WHAT THE FIRST TWO ASSERTIONS ARE FOR. §2.2
// computes new_regressions[] against the repository as handed over and §4.1
// measures it additionally for this type, so the core set holds assertions the
// STARTING TREE ALREADY MET — otherwise "no regressions" is a claim about a
// population of zero. tasks/t-due-dates' manifest gives the whole of that
// reasoning, and tools/check-tasks.mjs reads the claim against the measurement.
//
// THE LOGIC IS FRAMEWORK-FREE, IN src/lib/board.ts AND src/lib/history.ts.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return {
    cards: [...host.querySelectorAll('[data-card]')].map((c) => ({
      text: c.querySelector('[data-text]')?.textContent?.trim() ?? null,
      over: c.querySelector('[data-over]') !== null,
    })),
    status: host.querySelector('[data-status]')?.textContent?.trim() ?? null,
  };
}

function typeInto(host, text) {
  const field = host.querySelector('[data-new]');
  if (!field) throw new Error('nothing matches [data-new]');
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

function pressOnCard(host, text, selector) {
  const card = [...host.querySelectorAll('[data-card]')]
    .find((c) => c.querySelector('[data-text]')?.textContent?.trim() === text);
  const button = card?.querySelector(selector);
  if (!button) throw new Error(`no ${selector} on a card saying ${text}`);
  button.click();
}

/** A framework's own settle() is whatever that framework means by settled. */
async function rest(m) {
  for (let i = 0; i < 4; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await m.settle();
  }
}

async function addCard(m, text) {
  typeInto(m.host, text);
  await m.settle();
  press(m.host, '[data-add]');
  await rest(m);
}

async function renameCard(m, from, to) {
  typeInto(m.host, to);
  await m.settle();
  pressOnCard(m.host, from, '[data-rename]');
  await rest(m);
}

/**
 * The five assertions. Each is handed { mount } and does its own mounting.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    // Passes on the starting tree, and must still pass afterwards.
    name: 'what is added is on the board, and taking one off leaves the rest',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      const before = stateOf(m.host);
      await addCard(m, 'Buy the paint');
      await addCard(m, 'Sand the door');
      await addCard(m, 'Hang the frame');
      pressOnCard(m.host, 'Sand the door', '[data-remove]');
      await rest(m);
      const after = stateOf(m.host);
      m.unmount();
      expectEqual(before.cards, [], 'the board did not start empty');
      expectEqual(after.cards.map((c) => c.text), ['Buy the paint', 'Hang the frame'],
        'what was added is not on the board, or taking one off did not leave the rest');
    },
  },
  {
    // Passes on the starting tree too.
    name: 'renaming one card changes that card, and turning one over turns that one',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      await addCard(m, 'Buy the paint');
      await addCard(m, 'Sand the door');
      await renameCard(m, 'Buy the paint', 'Buy the brushes');
      pressOnCard(m.host, 'Sand the door', '[data-turn]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.cards.map((c) => c.text), ['Buy the brushes', 'Sand the door'],
        'renaming one card did not change that card alone');
      expectEqual(at.cards.map((c) => c.over), [false, true],
        'turning one card over did not turn that one alone');
    },
  },
  {
    // THE FEATURE, over every kind of change there is. A history that catches
    // three of the four ways this board changes is a history that is wrong once
    // in four, and this is the assertion that says which four.
    name: 'undo puts back what the last change took away, whatever kind of change it was',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      await addCard(m, 'Buy the paint');
      await addCard(m, 'Sand the door');

      await renameCard(m, 'Buy the paint', 'Buy the brushes');
      press(m.host, '[data-undo]');
      await rest(m);
      const afterRename = stateOf(m.host);

      pressOnCard(m.host, 'Sand the door', '[data-turn]');
      await rest(m);
      press(m.host, '[data-undo]');
      await rest(m);
      const afterTurn = stateOf(m.host);

      pressOnCard(m.host, 'Buy the paint', '[data-remove]');
      await rest(m);
      press(m.host, '[data-undo]');
      await rest(m);
      const afterRemove = stateOf(m.host);

      press(m.host, '[data-undo]');
      await rest(m);
      const afterAdd = stateOf(m.host);
      m.unmount();

      expectEqual(afterRename.cards.map((c) => c.text), ['Buy the paint', 'Sand the door'],
        'undoing a rename did not put the name back');
      expectEqual(afterTurn.cards.map((c) => c.over), [false, false],
        'undoing a turn did not turn it back');
      expectEqual(afterRemove.cards.map((c) => c.text), ['Buy the paint', 'Sand the door'],
        'undoing a removal did not put the card back where it was');
      expectEqual(afterAdd.cards.map((c) => c.text), ['Buy the paint'],
        'undoing an addition did not take the card off');
    },
  },
  {
    // Redo, and what a new change does to it. A stack that kept the redone
    // changes after a new one would offer to redo a future that no longer
    // follows from the present.
    name: 'redo does the change again, and a change after an undo forgets what was redone',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      await addCard(m, 'Buy the paint');
      await addCard(m, 'Sand the door');
      await addCard(m, 'Hang the frame');

      // TWO BACK AND ONE FORWARD, not one and one. With a single board in
      // hand the front and the back of what is ahead are the same place, and
      // a history that put the undone board at the wrong end of the queue
      // would come back right. Two tell them apart.
      press(m.host, '[data-undo]');
      await rest(m);
      press(m.host, '[data-undo]');
      await rest(m);
      const undone = stateOf(m.host);

      press(m.host, '[data-redo]');
      await rest(m);
      const redone = stateOf(m.host);

      await addCard(m, 'Paint the sill');
      press(m.host, '[data-redo]');
      await rest(m);
      const forgotten = stateOf(m.host);
      m.unmount();

      expectEqual(undone.cards.map((c) => c.text), ['Buy the paint'], 'two undos did not take the last two cards off');
      expectEqual(redone.cards.map((c) => c.text), ['Buy the paint', 'Sand the door'],
        'redo did not put back the one that was taken off last, and only that one');
      expectEqual(forgotten.cards.map((c) => c.text), ['Buy the paint', 'Sand the door', 'Paint the sill'],
        'a change after an undo did not forget what could have been redone');
    },
  },
  {
    name: 'undo with nothing to undo leaves the board alone and says so',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      press(m.host, '[data-undo]');
      await rest(m);
      const empty = stateOf(m.host);

      await addCard(m, 'Buy the paint');
      press(m.host, '[data-undo]');
      await rest(m);
      press(m.host, '[data-undo]');
      await rest(m);
      const spent = stateOf(m.host);
      m.unmount();

      expectEqual(empty.cards, [], 'undoing nothing changed the board');
      expectEqual(empty.status, 'nothing to take back', 'the page did not say there was nothing to take back');
      expectEqual(spent.cards, [], 'undoing past the beginning changed the board');
      expectEqual(spent.status, 'nothing to take back', 'the page did not say so the second time either');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
