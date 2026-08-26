// The core acceptance set of t-repair-todo. Harness-held: this file is never in
// the working tree the agent sees, and it is what decides green (§2.2).
//
// One file for all five frameworks, as every core set here is.
//
// This is a REPAIR task (§4.4): the repository is handed over with four
// deliberately injected errors, one of each kind §4.4 registers, and the work is
// to repair it to green. The injections are all in src/lib/, which is
// framework-free, so the same four faults sit at the same line spans in all five
// trees — see injections.json, whose spans are computed from the tree rather
// than written beside it.
//
// §4.5-c's INJECTION VISIBILITY constraint has two halves and this file is the
// second of them: "each error the §4.4 protocol injects must surface in at least
// one shipped test ... and must additionally cause at least one CORE test to
// fail on the repository as handed over". The shipped tests exercise the modules
// under src/lib/ directly; these drive the same modules through the user
// interface, and each injection is aimed at one of them:
//
//   i-01  api            -> assertion 2 (the order control disturbs the list)
//   i-02  import         -> assertion 0 (added text is shouted, not stored)
//   i-03  state_update   -> assertion 1 (an item cannot be un-marked)
//   i-04  old_syntax     -> assertion 3 (the share link is encoded the old way)
//
// Assertion 4 is aimed at no injection, which is deliberate: a core set whose
// every assertion falls to a planted fault says nothing about the repository
// that is left when they are all repaired.

/** What the page says, read through the DOM contract the task fixes. */
export function stateOf(host) {
  const left = host.querySelector('[data-remaining]');
  return {
    rows: [...host.querySelectorAll('[data-row]')].map((r) => ({
      id: r.getAttribute('data-row-id'),
      done: r.getAttribute('data-done'),
      label: r.querySelector('[data-label]')?.textContent?.trim() ?? null,
      share: r.querySelector('[data-share]')?.getAttribute('href') ?? null,
    })),
    remaining: left === null ? null : Number(left.textContent.trim()),
  };
}

function press(host, selector) {
  const button = host.querySelector(selector);
  if (!button) throw new Error(`nothing matches ${selector}`);
  button.click();
}

function pressWithId(host, attribute, id) {
  const button = [...host.querySelectorAll(`[${attribute}]`)].find((b) => b.getAttribute(`${attribute}-id`) === id);
  if (!button) throw new Error(`no [${attribute}] for ${id}`);
  button.click();
}

/**
 * Type into the one field. Through the prototype's setter rather than the
 * property, for the reason t-note-list found the hard way: React compares
 * against a value tracker before deciding an input event is a change.
 */
function typeInto(host, text) {
  const field = host.querySelector('[data-text]');
  if (!field) throw new Error('nothing matches [data-text]');
  const setValue = Object.getOwnPropertyDescriptor(
    field.ownerDocument.defaultView.HTMLInputElement.prototype,
    'value',
  ).set;
  setValue.call(field, text);
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
}

/** mount() returns { host, settle, unmount }. */
export const CORE = [
  {
    name: 'an added item is shown with the text that was typed',
    aimed_at: 'i-02',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, '  Call the plumber  ');
      await m.settle();
      press(m.host, '[data-add]');
      await m.settle();
      const rows = stateOf(m.host).rows;
      m.unmount();
      expectEqual(rows.at(-1)?.label, 'Call the plumber', 'the added item is not shown with the text that was typed');
    },
  },
  {
    // Marking and un-marking, not just marking. The first version of this
    // assertion only marked, which the fault it is aimed at survives: writing
    // done rather than turning it looks right until something is un-marked.
    name: 'an item can be marked done and un-marked again',
    aimed_at: 'i-03',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const before = stateOf(m.host).remaining;
      pressWithId(m.host, 'data-toggle', '1');
      await m.settle();
      const marked = stateOf(m.host);
      pressWithId(m.host, 'data-toggle', '1');
      await m.settle();
      const back = stateOf(m.host);
      m.unmount();
      expectEqual(before, 2, 'the count does not start at the number of unfinished items');
      expectEqual(marked.rows.find((r) => r.id === '1')?.done, 'true', 'the item is not shown as done');
      expectEqual(marked.remaining, 1, 'the count did not follow the marking');
      expectEqual(back.rows.find((r) => r.id === '1')?.done, 'false', 'the item could not be un-marked');
      expectEqual(back.remaining, 2, 'the count did not come back');
    },
  },
  {
    name: 'turning the order round and back shows the list as it was',
    aimed_at: 'i-01',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const before = stateOf(m.host).rows.map((r) => r.id);
      press(m.host, '[data-order]');
      await m.settle();
      const reversed = stateOf(m.host).rows.map((r) => r.id);
      press(m.host, '[data-order]');
      await m.settle();
      const back = stateOf(m.host).rows.map((r) => r.id);
      m.unmount();
      expectEqual(before, ['1', '2'], 'the list does not start in the order it was given');
      expectEqual(reversed, ['2', '1'], 'the order control did not turn the list round');
      expectEqual(back, before, 'turning the order back did not show the list as it was');
    },
  },
  {
    name: 'the share link of an item encodes what needs encoding',
    aimed_at: 'i-04',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const share = stateOf(m.host).rows.find((r) => r.id === '2')?.share;
      m.unmount();
      expectEqual(share, '/share?text=a%20%2B%20b', 'the share link is not the encoded one');
    },
  },
  {
    // Aimed at no injection. A core set whose every assertion falls to a planted
    // fault says nothing about the repository that is left once they are gone.
    name: 'taking an item off the list leaves the others',
    aimed_at: null,
    async run({ mount }) {
      const m = mount();
      await m.settle();
      pressWithId(m.host, 'data-remove', '1');
      await m.settle();
      const after = stateOf(m.host);
      m.unmount();
      expectEqual(after.rows.map((r) => r.id), ['2'], 'taking one item off did not leave the other');
      expectEqual(after.remaining, 1, 'the count did not follow the removal');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
