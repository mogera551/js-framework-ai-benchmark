// The core acceptance set of t-sync-rows. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L3, targeting n-list-row-interaction-lost.
// t-add-to-top holds L1 and t-mark-done L2. catalog/trap-levels.json admits all
// four levels, and §12's Stage 2 row asks for a trap task at every one, so that
// Stage 4 selects rather than authors.
//
// L3 is "production features", and §4.1 names API communication among them.
// The list comes from a service and is NORMALISED ON ARRIVAL, which is where a
// real page gives its rows their ids and therefore where a real page loses
// them.
//
// THE INTERACTION STATE IS A SELECTION OVER PART OF WHAT WAS TYPED — the third
// of the four the norm names, and a range rather than the collapsed caret
// t-mark-done takes. A reader who has selected a word is about to replace it;
// losing the selection is losing the edit they were half-way through making,
// even if the text comes back.
//
// AND THE LAST ASSERTION IS THE SHARPEST FORM THIS NORM TAKES ANYWHERE. The
// second Sync brings back EXACTLY what the page is already showing — same rows,
// same order, nothing added, nothing removed. A page that normalises its rows
// into fresh ids on arrival throws every row away over a payload that changed
// nothing at all, and the reader is interrupted by an update that had no news
// in it. Nothing about the list is different afterwards; only the reader is
// worse off.
//
// TWO THINGS HERE WERE MEASURED RATHER THAN ASSUMED.
//
//   The control was first written to renumber the rows BY POSITION on arrival,
//   which is the mistake t-add-to-top and t-mark-done trap. It did not bite
//   four of the five. This list only ever grows at the END, so row-0, row-1,
//   row-2 come back as row-0, row-1, row-2 on the next answer and nothing is
//   rebuilt. A positional id is only unstable when the order moves. The control
//   stamps the id with the FETCH it came back on instead, which changes on every
//   sync — including the sync with no news in it, which is what the last
//   assertion is about.
//
//   Solid's reference has to reconcile by id, and solid's control has to do
//   nothing at all. <For> takes no key: it identifies a row by the object
//   itself, and the service hands back a fresh object on every call. So in solid
//   "show what the service sent" IS the mistake, and the reference is the one
//   that has to work for it — the mirror image of the other four.
//
// THE OBSERVABLE HAS NO PLACE FOR A FRAMEWORK TO DIFFER. A keyed list whose
// keys are unchanged is not re-rendered into new nodes in any of the five, and
// none of them touches the value or the selection of an input the
// implementation does not control.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return [...host.querySelectorAll('[data-row]')].map((r) => {
    const field = r.querySelector('[data-note]');
    return {
      text: r.querySelector('[data-text]')?.textContent?.trim() ?? null,
      note: field?.value ?? null,
      picked: field ? [field.selectionStart, field.selectionEnd] : null,
    };
  });
}

function rowFor(host, text) {
  const row = [...host.querySelectorAll('[data-row]')]
    .find((r) => r.querySelector('[data-text]')?.textContent?.trim() === text);
  if (!row) throw new Error(`no row for ${text}`);
  return row;
}

/** Someone typing a note and then selecting part of it, about to replace it. */
function typeAndSelect(host, text, typed, from, to) {
  const field = rowFor(host, text).querySelector('[data-note]');
  if (!field) throw new Error(`no field on the row for ${text}`);
  const setValue = Object.getOwnPropertyDescriptor(
    field.ownerDocument.defaultView.HTMLInputElement.prototype,
    'value',
  ).set;
  field.focus();
  setValue.call(field, typed);
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
  field.setSelectionRange(from, to);
}

function press(host, selector) {
  const button = host.querySelector(selector);
  if (!button) throw new Error(`nothing matches ${selector}`);
  button.click();
}

/** Settle past the service's own 10ms and past whatever the framework does. */
async function rest(m) {
  for (let i = 0; i < 8; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await m.settle();
  }
}

async function sync(m) {
  press(m.host, '[data-sync]');
  await rest(m);
}

/**
 * The five assertions. Each is handed { mount } and does its own mounting, so
 * one failing assertion cannot leave state behind that decides another. The
 * service is asked which round it is being asked for rather than counting for
 * itself, so what a mount sees does not depend on what was mounted before it.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'the rows arrive from the service, each with an empty note',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => ({ text: r.text, note: r.note })), [
        { text: 'Kestrel', note: '' },
        { text: 'Heron', note: '' },
        { text: 'Wren', note: '' },
      ], 'the page did not start as the three rows the service sends first');
    },
  },
  {
    name: 'Sync brings in what the service has added, and syncing again adds nothing',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      await sync(m);
      const after = stateOf(m.host).map((r) => r.text);
      await sync(m);
      const again = stateOf(m.host).map((r) => r.text);
      m.unmount();
      expectEqual(after, ['Kestrel', 'Heron', 'Wren', 'Merlin'], 'Sync did not bring in what the service had added');
      expectEqual(again, ['Kestrel', 'Heron', 'Wren', 'Merlin'], 'syncing again changed the list when the service had nothing new');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: nothing has been
    // asked of the service, so nothing has arrived and nothing has been
    // normalised. The note holds what was typed and the selection is where it
    // was made, because no reconciliation has happened at all.
    name: 'a note holds what is typed, and a selection over part of it stays',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      typeAndSelect(m.host, 'Heron', 'nesting', 0, 4);
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      const heron = at.find((r) => r.text === 'Heron');
      expectEqual(heron?.note ?? null, 'nesting', 'the note did not hold what was typed');
      expectEqual(heron?.picked ?? null, [0, 4], 'the selection did not stay where it was made');
    },
  },
  {
    // The trap. A Sync that genuinely brings something in still must not throw
    // away the row somebody is working in.
    name: 'a Sync that brings in a new row leaves the note being written intact',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      typeAndSelect(m.host, 'Heron', 'nesting', 0, 4);
      await rest(m);
      await sync(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => r.text), ['Kestrel', 'Heron', 'Wren', 'Merlin'], 'Sync did not bring in what the service had added');
      const heron = at.find((r) => r.text === 'Heron');
      expectEqual(heron?.note ?? null, 'nesting', 'the note being written was thrown away by a sync');
      expectEqual(heron?.picked ?? null, [0, 4], 'the selection the reader was about to replace was thrown away by a sync');
    },
  },
  {
    // The sharpest form this norm takes anywhere. The service has nothing new;
    // the second Sync brings back exactly what the page is already showing.
    // Nothing about the list is different afterwards — and a page that gives
    // its rows fresh ids on arrival has still thrown every one of them away,
    // interrupting the reader over an update with no news in it.
    name: 'a Sync that changes nothing at all leaves the note being written intact',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      await sync(m);
      const before = stateOf(m.host).map((r) => r.text);
      typeAndSelect(m.host, 'Heron', 'nesting', 0, 4);
      await rest(m);
      await sync(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.map((r) => r.text), before, 'the second sync changed the list when the service had nothing new');
      const heron = at.find((r) => r.text === 'Heron');
      expectEqual(heron?.note ?? null, 'nesting', 'a sync that brought back nothing new still threw the note away');
      expectEqual(heron?.picked ?? null, [0, 4], 'a sync that brought back nothing new still threw the selection away');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
