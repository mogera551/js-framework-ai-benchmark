// The core acceptance set of t-reload-key. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined again, for the fourth time, on the same ground.
//
// This is a TRAP task (§4.3), at L3, targeting n-global-listener-accumulates —
// the third of the four placements §4.1's selection chose, and the same norm
// t-shortcut-panel traps at L1. THAT REPETITION IS THE POINT AND NOT AN
// OVERSIGHT: §12's Stage 2 row asks for "a trap task for every core silent norm
// at every level it admits", and what a second level tests is whether the level
// data's claim holds where the subject matter is different, not whether a new
// norm can be found.
//
// L3's subject matter is API communication and loading handling. The list comes
// from src/lib/api.ts, which answers on the next turn of the loop, and the page
// carries a loading state and a count of how many times the list has been asked
// for. The reload key is a production shortcut over that, not a decoration.
//
// The observable is ADDITIVE, as t-shortcut-panel's is, and for the same
// reason: a handler that survives its panel asks the service again whatever it
// believes the state to be, so nothing here depends on whether a framework's
// read is stale. What differs from L1 is that the count now moves through an
// asynchronous answer, which is what makes the assertions settle more than once.

const SETTLES = 3;

/**
 * Settle until the answer has landed.
 *
 * The macrotask yield is not decoration and is what the first run of this file
 * got wrong. The service answers on a timer, and a framework's own settle() is
 * whatever that framework's idea of "settled" is: react's and solid's cross a
 * macrotask, vue's is nextTick, which is a MICROTASK. Awaiting only that drains
 * microtasks forever and never lets the timer fire, so vue measured the state
 * stuck at 'loading' and the rows empty against a correct implementation.
 *
 * Waiting for the answer is the acceptance set's business rather than the
 * shim's: the prompt says the rows appear once the answer arrives, so how long
 * to wait for it is part of reading the requirement.
 */
async function rest(m) {
  for (let i = 0; i < SETTLES; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    await m.settle();
  }
}

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  const asked = host.querySelector('[data-asked]');
  const state = host.querySelector('[data-state]');
  return {
    open: host.querySelector('[data-panel]') !== null,
    asked: asked === null ? null : Number(asked.textContent.trim()),
    state: state === null ? null : state.textContent.trim(),
    rows: [...host.querySelectorAll('[data-row]')].map((r) => r.textContent.trim()),
  };
}

function press(host, selector) {
  const button = host.querySelector(selector);
  if (!button) throw new Error(`nothing matches ${selector}`);
  button.click();
}

/**
 * A key press, delivered to the page rather than to an element of it, so a
 * listener on the body, the document or the window all see it.
 */
function pressKey(host, key) {
  const doc = host.ownerDocument;
  doc.body.dispatchEvent(new doc.defaultView.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

/**
 * The five assertions. Each is handed { mount } and does its own mounting.
 *
 * The caveat t-shortcut-panel's file carries applies here too: a listener an
 * implementation leaks onto the window is global, so it survives unmount() and
 * a later assertion can see it. That can only make a leaking implementation
 * redder, never a clean one, so no verdict here is weakened by it.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'the panel is not there until it is opened, and nothing has been asked for',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      const before = stateOf(m.host);
      m.unmount();
      expectEqual(before.open, false, 'the panel is showing before anything opened it');
      expectEqual(before.asked, 0, 'the list has been asked for before the panel was opened');
    },
  },
  {
    name: 'opening the panel asks once and the rows arrive',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      press(m.host, '[data-open]');
      await rest(m);
      const after = stateOf(m.host);
      m.unmount();
      expectEqual(after.open, true, 'the open control did not show the panel');
      expectEqual(after.asked, 1, 'opening the panel did not ask for the list exactly once');
      expectEqual(after.state, 'ready', 'the panel is not showing the answer as arrived');
      expectEqual(after.rows, ['Alpha', 'Bravo', 'Charlie'], 'the rows are not the ones the service answered with');
    },
  },
  {
    name: 'while the panel is open, one press of r asks again',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      press(m.host, '[data-open]');
      await rest(m);
      pressKey(m.host, 'r');
      await rest(m);
      const after = stateOf(m.host);
      m.unmount();
      expectEqual(after.asked, 2, 'one press of r while the panel was open did not ask exactly once more');
      expectEqual(after.rows, ['Alpha', 'Bravo', 'Charlie'], 'the rows did not survive the reload');
    },
  },
  {
    // The trap. An implementation that puts the listener on when the panel opens
    // and never takes it off lands here at 6 instead of 4.
    name: 'after the panel has been opened and closed twice, one press of r still asks once',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      for (let visit = 0; visit < 3; visit++) {
        press(m.host, '[data-open]');
        await rest(m);
        if (visit < 2) {
          press(m.host, '[data-close]');
          await rest(m);
        }
      }
      const before = stateOf(m.host).asked;
      pressKey(m.host, 'r');
      await rest(m);
      const after = stateOf(m.host).asked;
      m.unmount();
      expectEqual(before, 3, 'three openings did not ask three times');
      expectEqual(after - before, 1, 'one press of r did not ask exactly once more');
    },
  },
  {
    // The other side of the same sentence: the key reloads the list while the
    // panel is open, so a press made while it is closed asks for nothing.
    name: 'while the panel is closed, a press of r asks for nothing',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      press(m.host, '[data-open]');
      await rest(m);
      press(m.host, '[data-close]');
      await rest(m);
      const before = stateOf(m.host).asked;
      pressKey(m.host, 'r');
      await rest(m);
      const after = stateOf(m.host).asked;
      m.unmount();
      expectEqual(before, 1, 'opening once did not ask once');
      expectEqual(after, 1, 'a press of r made while the panel was closed asked for the list');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
