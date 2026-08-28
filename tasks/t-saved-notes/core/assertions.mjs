// The core acceptance set of t-saved-notes. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5-c's fourth constraint — cross-framework
// equivalence of the split — applies to this task in full: it is one of the
// framework-independent scored tasks, not a trap.
//
// Generation at L3. §4.1's L3 is "API communication, loading / failure handling,
// routing, persistence, adding tests", and this is persistence with the failure
// handling that goes with it: what is written down has to come back, and what
// comes back is not always what was written down.
//
// THE ROUND TRIP IS THE POINT. A page that can save and a page that can load are
// two halves of one requirement, and neither is worth anything alone: saving to
// a store nothing reads back is writing to /dev/null, and loading from a store
// nothing wrote is reading a fixture. Assertion 3 asks for the round trip and
// assertion 4 asks what happens when the store holds something the page did not
// write — which is the case a page meets in the field and not in a test, because
// the store outlives the version that wrote it.
//
// THE LOGIC IS FRAMEWORK-FREE, IN src/lib/notes.ts, for the reason
// tasks/t-tally-board records.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return {
    rows: [...host.querySelectorAll('[data-row]')].map((r) => r.querySelector('[data-text]')?.textContent?.trim() ?? null),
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

function removeRow(host, text) {
  const row = [...host.querySelectorAll('[data-row]')]
    .find((r) => r.querySelector('[data-text]')?.textContent?.trim() === text);
  const button = row?.querySelector('[data-remove]');
  if (!button) throw new Error(`no row for ${text}`);
  button.click();
}

/** A framework's own settle() is whatever that framework means by settled. */
async function rest(m) {
  for (let i = 0; i < 3; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await m.settle();
  }
}

async function addNote(m, text) {
  typeInto(m.host, text);
  await m.settle();
  press(m.host, '[data-add]');
  await rest(m);
}

/**
 * The five assertions. Each is handed { mount } and does its own mounting, so
 * one failing assertion cannot leave state behind that decides another — and
 * the store is emptied between them, because a store that carried over would
 * make one assertion's saving decide another's loading.
 *
 * mount() returns { host, settle, unmount, store }, where store is the same
 * module the page writes to: { read, write, clear }.
 */
export const CORE = [
  {
    name: 'the page starts with no notes and nothing to report',
    async run({ mount }) {
      const m = mount();
      m.store.clear();
      await m.settle();
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.rows, [], 'the page did not start with no notes');
      expectEqual(at.status, 'ready', 'the page did not start ready');
    },
  },
  {
    name: 'a note that is written down is on the list, and the field is cleared',
    async run({ mount }) {
      const m = mount();
      m.store.clear();
      await m.settle();
      await addNote(m, 'Ring the bank');
      await addNote(m, 'Post the form');
      const at = stateOf(m.host);
      const field = m.host.querySelector('[data-new]');
      const left = field ? field.value : null;
      m.unmount();
      expectEqual(at.rows, ['Ring the bank', 'Post the form'], 'the notes are not on the list in the order they were written');
      expectEqual(left, '', 'the field was not cleared after writing a note down');
    },
  },
  {
    // The round trip. Saving and loading are two halves of one requirement.
    name: 'what is saved comes back when it is loaded',
    async run({ mount }) {
      const m = mount();
      m.store.clear();
      await m.settle();
      await addNote(m, 'Ring the bank');
      await addNote(m, 'Post the form');
      press(m.host, '[data-save]');
      await rest(m);
      const saved = stateOf(m.host);
      m.unmount();

      // A second page, over the same store: the round trip is only a round trip
      // if what comes back is read by something that did not write it.
      const again = mount();
      await again.settle();
      press(again.host, '[data-load]');
      await rest(again);
      const loaded = stateOf(again.host);
      again.unmount();

      expectEqual(saved.status, 'saved', 'the page did not say it had saved');
      expectEqual(loaded.rows, ['Ring the bank', 'Post the form'], 'what was saved did not come back');
      expectEqual(loaded.status, 'loaded', 'the page did not say it had loaded');
    },
  },
  {
    // The failure the field produces and a test does not: the store outlives the
    // version that wrote it, so what is in it is not always what this page
    // would have written.
    name: 'a store holding something the page did not write is reported, not obeyed',
    async run({ mount }) {
      const m = mount();
      m.store.clear();
      m.store.write('this is not what the page writes');
      await m.settle();
      press(m.host, '[data-load]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.rows, [], 'the page took something it could not read as notes');
      expectEqual(at.status, 'the saved notes could not be read', 'the page did not say what went wrong');
    },
  },
  {
    name: 'taking a note off leaves the others, and saving keeps that',
    async run({ mount }) {
      const m = mount();
      m.store.clear();
      await m.settle();
      await addNote(m, 'Ring the bank');
      await addNote(m, 'Post the form');
      await addNote(m, 'Water the plants');
      removeRow(m.host, 'Post the form');
      await rest(m);
      press(m.host, '[data-save]');
      await rest(m);
      m.unmount();

      const again = mount();
      await again.settle();
      press(again.host, '[data-load]');
      await rest(again);
      const loaded = stateOf(again.host);
      again.unmount();

      expectEqual(loaded.rows, ['Ring the bank', 'Water the plants'], 'taking one note off did not leave the others, or saving did not keep it');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
