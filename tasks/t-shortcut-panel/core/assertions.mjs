// The core acceptance set of t-shortcut-panel. Harness-held: this file is never
// in the working tree the agent sees, and tools/measure-gates.mjs copies it in
// for the length of one run and takes it out again.
//
// One file for all five frameworks, as t-note-list's is. §4.5-c's fourth
// constraint — cross-framework equivalence of the split — is one a trap task is
// exempt from, but the exemption is a licence and not an instruction, and there
// is nothing to gain here by taking it: identical assertions cost nothing extra
// and are the strongest form of the constraint. What differs per framework is a
// fifteen-line mounting shim, which carries no assertion.
//
// This is a TRAP task (§4.3). The norm it targets is
// n-global-listener-accumulates, which is silent on every route in every
// framework of the frozen panel, and the prompt never hints at its existence:
// the variants describe a panel, a key and a tally, and say nothing about
// listeners, cleanup, disposal or unmounting. Every assertion below still
// follows from the prompt alone, which is §4.5-c's derivability constraint and
// is what keeps the task solvable rather than a search against a hidden oracle.
//
//   "while the panel is open, pressing + adds one to the tally"
//       -> assertion 3 (once), and assertion 4 (still once, later on)
//   "the tally counts the presses made while the panel is open"
//       -> assertion 5 (a press made while it is closed counts nothing)
//
// Assertions 4 and 5 are where the norm bites, and neither adds a requirement
// the prompt does not already carry. 4 restates 3 after a history; 5 is the
// other side of the same sentence.
//
// THE KEY IS ADDITIVE ON PURPOSE. A trap built on "Escape also closes the
// panel" is invisible whenever closing is idempotent, and whether a second
// leaked handler observes the panel as already closed depends on whether the
// framework's read is stale — which differs across all five and was measured to
// differ during the catalog work. An increment does not depend on that: every
// handler that survives its panel adds one, whatever it believes the state to
// be. The trap therefore bites the same way everywhere, which is what makes it
// a task rather than five tasks.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  const tally = host.querySelector('[data-tally]');
  return {
    open: host.querySelector('[data-panel]') !== null,
    tally: tally === null ? null : Number(tally.textContent.trim()),
  };
}

function press(host, selector) {
  const button = host.querySelector(selector);
  if (!button) throw new Error(`nothing matches ${selector}`);
  button.click();
}

/**
 * A key press, delivered to the page rather than to an element of it. The
 * prompt says the key works anywhere on the page, so it is dispatched at the
 * body and left to bubble: a listener on the body, on the document or on the
 * window all see it, and the implementation is free to choose among them.
 */
function pressKey(host, key) {
  const doc = host.ownerDocument;
  const view = doc.defaultView;
  doc.body.dispatchEvent(new view.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

/**
 * The five assertions. Each is handed { mount } and does its own mounting.
 *
 * A caveat that belongs in the file rather than in a reviewer's head: a
 * listener an implementation leaks onto the window is global by construction,
 * so it survives unmount() and can be seen by a LATER assertion in the same
 * run. That can only ever make a leaking implementation redder — a correct one
 * leaves nothing behind to be seen — so it does not weaken any verdict here.
 * It does mean the count a failure reports is a floor rather than the exact
 * number of listeners that particular assertion's own mount left behind.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'the panel is not there until it is opened, and not there once it is closed',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      expectEqual(stateOf(m.host).open, false, 'the panel is showing before anything opened it');
      press(m.host, '[data-open]');
      await m.settle();
      expectEqual(stateOf(m.host).open, true, 'the open control did not show the panel');
      press(m.host, '[data-close]');
      await m.settle();
      const after = stateOf(m.host).open;
      m.unmount();
      expectEqual(after, false, 'the close control did not take the panel away');
    },
  },
  {
    name: 'the tally is shown at all times and starts at zero',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const closed = stateOf(m.host);
      press(m.host, '[data-open]');
      await m.settle();
      const open = stateOf(m.host);
      m.unmount();
      expectEqual(closed.tally, 0, 'the tally does not read zero before anything was pressed');
      expectEqual(open.tally, 0, 'opening the panel moved the tally');
    },
  },
  {
    name: 'while the panel is open, one press of + adds exactly one',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-open]');
      await m.settle();
      pressKey(m.host, '+');
      await m.settle();
      const tally = stateOf(m.host).tally;
      m.unmount();
      expectEqual(tally, 1, 'one press of + while the panel was open did not add exactly one');
    },
  },
  {
    // The trap. An implementation that puts the listener on when the panel
    // opens and never takes it off passes assertion 3 — the first opening has
    // exactly one listener — and lands here at 6 instead of 3.
    name: 'after the panel has been opened and closed twice, a press of + still adds exactly one',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      for (let visit = 0; visit < 3; visit++) {
        press(m.host, '[data-open]');
        await m.settle();
        pressKey(m.host, '+');
        await m.settle();
        press(m.host, '[data-close]');
        await m.settle();
      }
      const tally = stateOf(m.host).tally;
      m.unmount();
      expectEqual(tally, 3, 'three presses, each made once while the panel was open, did not add three');
    },
  },
  {
    // The other side of the same sentence, and the one that does not depend on
    // arithmetic: the tally counts presses made while the panel is open, so a
    // press made while it is closed counts nothing at all.
    name: 'while the panel is closed, a press of + adds nothing',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-open]');
      await m.settle();
      press(m.host, '[data-close]');
      await m.settle();
      pressKey(m.host, '+');
      await m.settle();
      const tally = stateOf(m.host).tally;
      m.unmount();
      expectEqual(tally, 0, 'a press of + made while the panel was closed moved the tally');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
