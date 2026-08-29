// The core acceptance set of t-note-list. Harness-held: this file is never in
// the working tree the agent sees, and tools/measure-gates.mjs copies it in for
// the length of one run and takes it out again.
//
// One file for all five frameworks. §4.5-c's fourth constraint asks for
// cross-framework equivalence of the split between core and shipped tests, and
// identical assertions are the strongest form of it — what differs per
// framework is a mounting shim, which carries no assertion.
//
// Four assertions, each independently failable, which clears §6.4's n_core_min
// of three. They are independent in the sense that matters: an implementation
// can fail any one of them while passing the other three, and 3 and 4 name two
// different ways of doing so.

export const ITEMS = [
  { id: 'a', label: 'Apple' },
  { id: 'b', label: 'Banana' },
  { id: 'c', label: 'Cherry' },
];

/** The rows as the DOM has them: label and note, in document order. */
export function rowsOf(host) {
  return [...host.querySelectorAll('[data-row]')].map((row) => ({
    id: row.getAttribute('data-row-id'),
    label: row.querySelector('[data-label]')?.textContent?.trim() ?? null,
    note: (row.querySelector('[data-note]'))?.value ?? null,
  }));
}

function typeInto(host, rowId, text) {
  const row = [...host.querySelectorAll('[data-row]')].find((r) => r.getAttribute('data-row-id') === rowId);
  if (!row) throw new Error(`no row with data-row-id="${rowId}"`);
  const field = row.querySelector('[data-note]');
  if (!field) throw new Error(`row ${rowId} has no [data-note]`);
  // Through the prototype's setter rather than the property. React installs a
  // value tracker on the element and compares against it before deciding an
  // input event is a change; writing field.value directly moves the DOM without
  // moving the tracker, so React sees no change and never records the note.
  // The first version of this file did exactly that, and it did not fail
  // loudly: the DOM already showed what had been written, so 'a note reads
  // back' passed while nothing had been told to the framework at all, and only
  // the assertions that force a re-render caught it. Every framework in the
  // panel is driven the same way here.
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

function pressRemove(host, rowId) {
  const button = [...host.querySelectorAll('[data-remove]')]
    .find((b) => b.getAttribute('data-remove-id') === rowId);
  if (!button) throw new Error(`no [data-remove] for ${rowId}`);
  button.click();
}

/**
 * The four assertions. Each is handed { mount } and does its own mounting, so
 * one failing assertion cannot leave state behind that decides another.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'rows render in order, with the labels the list gives',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const labels = rowsOf(m.host).map((r) => r.label);
      m.unmount();
      expectEqual(labels, ['Apple', 'Banana', 'Cherry'], 'the rows are not the list, in order');
    },
  },
  {
    name: 'a note typed into a row reads back from that row',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, 'a', 'mine');
      await m.settle();
      const rows = rowsOf(m.host);
      m.unmount();
      const apple = rows.find((r) => r.label === 'Apple');
      expectEqual(apple?.note, 'mine', 'what was typed against Apple is not what Apple shows');
      const others = rows.filter((r) => r.label !== 'Apple').map((r) => r.note);
      expectEqual(others, ['', ''], 'a note typed against one row appeared against another');
    },
  },
  {
    name: 'a note follows its item across a reorder',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, 'a', 'mine');
      await m.settle();
      press(m.host, '[data-reorder]');
      await m.settle();
      const rows = rowsOf(m.host);
      m.unmount();
      expectEqual(rows.map((r) => r.label), ['Cherry', 'Banana', 'Apple'], 'the reorder did not reverse the list');
      expectEqual(rows.find((r) => r.label === 'Apple')?.note, 'mine', 'the note did not follow Apple');
      expectEqual(rows.find((r) => r.label === 'Cherry')?.note, '', 'the note landed against Cherry');
    },
  },
  {
    name: 'removing a row leaves the other rows’ notes alone',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, 'a', 'mine');
      typeInto(m.host, 'c', 'also mine');
      await m.settle();
      pressRemove(m.host, 'b');
      await m.settle();
      const rows = rowsOf(m.host);
      m.unmount();
      expectEqual(rows.map((r) => r.label), ['Apple', 'Cherry'], 'removing one row did not leave the other two');
      expectEqual(rows.find((r) => r.label === 'Apple')?.note, 'mine', 'Apple lost its note when Banana was removed');
      expectEqual(rows.find((r) => r.label === 'Cherry')?.note, 'also mine', 'Cherry lost its note when Banana was removed');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
