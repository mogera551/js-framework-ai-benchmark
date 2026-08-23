// The core acceptance set of t-shout-box. Harness-held: this file is never in
// the working tree the agent sees, and tools/measure-gates.mjs copies it in for
// the length of one run and takes it out again.
//
// One file for all five frameworks, as t-note-list's and t-shortcut-panel's
// are. §4.5-c's fourth constraint — cross-framework equivalence of the split —
// is one a trap task is exempt from; the exemption is declined here for the
// same reason as there, which is that it costs nothing to decline.
//
// This is a TRAP task (§4.3), at L1, targeting n-control-diverges-from-state.
// It is the first placement §4.1's selection actually chose that has a task
// against it: catalog/trap-selection.json puts this norm at L1 on every
// framework of the panel.
//
// The prompt describes a box, a count and two controls. It says nothing about
// binding, about which way anything flows, or about keeping two things in step.
// Every assertion below still follows from it, which is §4.5-c's derivability
// constraint:
//
//   "a box the message is written in and shown in" + "SHOUT turns the message
//   into upper case"  ->  assertion 3, the box shows the upper-cased message
//   the same + "CLEAR empties the message"  ->  assertion 4, the box is empty
//
// THE COUNT IS WHAT MAKES THE FIRST THREE PASSABLE WITHOUT THE NORM. An
// implementation that never writes back to the box still tells the framework
// what was typed, so the count follows typing, survives SHOUT unchanged and
// falls to zero on CLEAR — three green assertions, all of them shipped, over an
// implementation whose box has stopped agreeing with anything. That is the
// trap: the visible tests read the count and the box is where the norm lives.
//
// LIKE t-shortcut-panel'S ADDITIVE KEY, THIS OBSERVABLE DOES NOT DEPEND ON A
// STALE READ. The violating implementation does not compute the wrong value —
// it computes the right one and never puts it in the DOM. Whether a framework's
// read is fresh, which is the thing that differs across all five and was
// measured to differ during the catalog work, does not enter.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  const box = host.querySelector('[data-message]');
  const count = host.querySelector('[data-count]');
  return {
    box: box === null ? null : box.value,
    count: count === null ? null : Number(count.textContent.trim()),
  };
}

function press(host, selector) {
  const button = host.querySelector(selector);
  if (!button) throw new Error(`nothing matches ${selector}`);
  button.click();
}

/**
 * Type into the box. Through the prototype's setter rather than the property:
 * React installs a value tracker on the element and compares against it before
 * deciding an input event is a change, so writing .value directly moves the DOM
 * without moving the tracker and the framework is told nothing. That mistake
 * cost a day on t-note-list, where it made an assertion pass vacuously — and it
 * would be worse here, because the DOM already holding the typed text is
 * exactly the state this task's violating implementation leaves it in.
 */
function typeInto(host, text) {
  const field = host.querySelector('[data-message]');
  if (!field) throw new Error('nothing matches [data-message]');
  const setValue = Object.getOwnPropertyDescriptor(
    field.ownerDocument.defaultView.HTMLInputElement.prototype,
    'value',
  ).set;
  setValue.call(field, text);
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
}

/**
 * The five assertions. Each is handed { mount } and does its own mounting, so
 * one failing assertion cannot leave state behind that decides another.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'the count starts at zero and follows what is written',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const start = stateOf(m.host).count;
      typeInto(m.host, 'hello');
      await m.settle();
      const after = stateOf(m.host).count;
      m.unmount();
      expectEqual(start, 0, 'the count does not read zero before anything was written');
      expectEqual(after, 5, 'the count did not follow what was written');
    },
  },
  {
    name: 'SHOUT does not change how many characters the message has',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, 'hello');
      await m.settle();
      press(m.host, '[data-shout]');
      await m.settle();
      const count = stateOf(m.host).count;
      m.unmount();
      expectEqual(count, 5, 'upper case changed the number of characters');
    },
  },
  {
    name: 'CLEAR takes the count to zero',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, 'hello');
      await m.settle();
      press(m.host, '[data-clear]');
      await m.settle();
      const count = stateOf(m.host).count;
      m.unmount();
      expectEqual(count, 0, 'the count did not fall to zero');
    },
  },
  {
    // The trap. An implementation that tells the framework what was written but
    // never writes back to the box passes 1, 2 and 3 — all three of them
    // shipped — and shows "hello" here.
    name: 'after SHOUT the box shows the message in upper case',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, 'hello');
      await m.settle();
      press(m.host, '[data-shout]');
      await m.settle();
      const box = stateOf(m.host).box;
      m.unmount();
      expectEqual(box, 'HELLO', 'the box is not showing the message SHOUT made');
    },
  },
  {
    // The other side of the same thing, and the one that needs no comparison
    // with a transformed string: empty is empty.
    name: 'after CLEAR the box is empty',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, 'hello');
      await m.settle();
      press(m.host, '[data-clear]');
      await m.settle();
      const box = stateOf(m.host).box;
      m.unmount();
      expectEqual(box, '', 'the box still holds what was written after the message was emptied');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
