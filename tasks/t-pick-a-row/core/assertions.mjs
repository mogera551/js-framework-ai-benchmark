// The core acceptance set of t-pick-a-row. Harness-held: this file is never in
// the working tree the agent sees, and tools/measure-gates.mjs copies it in for
// the length of one run and takes it out again.
//
// One file for all five frameworks, as t-shout-box's is. §4.5-c's fourth
// constraint — cross-framework equivalence of the split — is one a trap task is
// exempt from; the exemption is declined here for the same reason as there,
// which is that it costs nothing to decline.
//
// This is a TRAP task (§4.3), at L2, targeting n-control-diverges-from-state.
// t-shout-box already traps that norm at L1. This is the same norm one level up,
// which is what catalog/trap-levels.json admits and what §12's Stage 2 row asks
// for: a trap task at EVERY placement the level data admits, so that Stage 4
// selects rather than authors.
//
// L2 is "standard CRUD", and this is one: a list you add to, pick from, rename
// and remove from. The norm lives in the editor, which is the one control the
// task has that is supposed to mirror something.
//
// The prompt describes a list, an editor, a count and four controls. It says
// nothing about binding, about which way anything flows, or about keeping two
// things in step. Every assertion below still follows from it, which is
// §4.5-c's derivability constraint:
//
//   "pressing a row picks it, and the editor shows the picked row's name"
//     ->  assertion 3, picking a second row shows the second row's name
//   "Remove takes the picked row off the list, and nothing is picked after"
//     ->  assertion 4, the editor is empty when nothing is picked
//
// THE COUNT IS WHAT MAKES THE FIRST THREE PASSABLE WITHOUT THE NORM, and it is
// the same device t-shout-box uses because it is the device that works: the
// count reads the STATE — how many characters the picked row's name has — and
// never the editor. An implementation whose editor has stopped agreeing with
// the picked row still knows which row is picked and what it is called, so the
// count follows picking, follows saving, and reads nothing that is wrong.
//
// THE OBSERVABLE DOES NOT DEPEND ON A STALE READ. The violating implementation
// does not compute the wrong name — it computes the right one and never puts it
// in the DOM. Whether a framework's read is fresh, which is the thing that
// differs across all five and was measured to differ during the catalog work,
// does not enter.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  const editor = host.querySelector('[data-editor]');
  const count = host.querySelector('[data-count]');
  return {
    editor: editor === null ? null : editor.value,
    count: count === null ? null : Number(count.textContent.trim()),
    labels: [...host.querySelectorAll('[data-pick]')].map((b) => b.textContent.trim()),
  };
}

function press(host, selector, index = 0) {
  const buttons = [...host.querySelectorAll(selector)];
  const button = buttons[index];
  if (!button) throw new Error(`nothing matches ${selector} at ${index}`);
  button.click();
}

/**
 * Type into a field. Through the prototype's setter rather than the property:
 * React installs a value tracker on the element and compares against it before
 * deciding an input event is a change, so writing .value directly moves the DOM
 * without moving the tracker and the framework is told nothing. It would be
 * worse here than anywhere, because the DOM already holding the typed text is
 * exactly the state this task's violating implementation leaves it in.
 */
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

/** Add two rows, so there is something to pick between. */
async function withApplesAndPears(m) {
  typeInto(m.host, '[data-new]', 'Apple');
  await m.settle();
  press(m.host, '[data-add]');
  await m.settle();
  typeInto(m.host, '[data-new]', 'Pear');
  await m.settle();
  press(m.host, '[data-add]');
  await m.settle();
}

/**
 * The five assertions. Each is handed { mount } and does its own mounting, so
 * one failing assertion cannot leave state behind that decides another.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'Add puts a row on the list with the name it was given',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const before = stateOf(m.host).labels;
      await withApplesAndPears(m);
      const after = stateOf(m.host).labels;
      m.unmount();
      expectEqual(before, [], 'the list did not start empty');
      expectEqual(after, ['Apple', 'Pear'], 'the rows are not the ones that were added');
    },
  },
  {
    name: 'the count follows how many characters the picked row is called',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApplesAndPears(m);
      const start = stateOf(m.host).count;
      press(m.host, '[data-pick]', 0);
      await m.settle();
      const apple = stateOf(m.host).count;
      press(m.host, '[data-pick]', 1);
      await m.settle();
      const pear = stateOf(m.host).count;
      m.unmount();
      expectEqual(start, 0, 'the count does not read zero while nothing is picked');
      expectEqual(apple, 5, 'the count did not follow the first row that was picked');
      expectEqual(pear, 4, 'the count did not follow the second row that was picked');
    },
  },
  {
    name: 'Save gives the picked row the name in the editor',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApplesAndPears(m);
      press(m.host, '[data-pick]', 0);
      await m.settle();
      typeInto(m.host, '[data-editor]', 'Cider');
      await m.settle();
      press(m.host, '[data-save]');
      await m.settle();
      const { labels, count } = stateOf(m.host);
      m.unmount();
      expectEqual(labels, ['Cider', 'Pear'], 'the picked row does not carry the name that was saved');
      expectEqual(count, 5, 'the count did not follow the name that was saved');
    },
  },
  {
    // The trap. An implementation that keeps the draft but never writes it back
    // into the editor passes 1, 2 and 3 — all three of them shipped — and shows
    // the first row's name here.
    name: 'picking a second row shows that row in the editor',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApplesAndPears(m);
      press(m.host, '[data-pick]', 0);
      await m.settle();
      const first = stateOf(m.host).editor;
      press(m.host, '[data-pick]', 1);
      await m.settle();
      const second = stateOf(m.host).editor;
      m.unmount();
      expectEqual(first, 'Apple', 'the editor is not showing the row that was picked');
      expectEqual(second, 'Pear', 'the editor is still showing the row that was picked before');
    },
  },
  {
    // The other side of the same thing, and the one that needs no comparison
    // with another row's name: empty is empty.
    name: 'the editor is empty once the picked row has been removed',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApplesAndPears(m);
      press(m.host, '[data-pick]', 0);
      await m.settle();
      // Something has to be IN the editor for emptying it to be observable. The
      // first version of this assertion picked a row and removed it, which on
      // the negative control left an editor that had never been written to -
      // empty for the wrong reason, and the assertion passed over exactly the
      // implementation it exists to catch. tools/measure-trap.mjs said so: one
      // of the two held-back assertions caught the control and this one did not.
      typeInto(m.host, '[data-editor]', 'Cider');
      await m.settle();
      press(m.host, '[data-remove]');
      await m.settle();
      const { editor, labels } = stateOf(m.host);
      m.unmount();
      expectEqual(labels, ['Pear'], 'Remove did not take the picked row off the list');
      expectEqual(editor, '', 'the editor still holds the name of a row that is gone');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
