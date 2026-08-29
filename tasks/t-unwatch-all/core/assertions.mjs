// The core acceptance set of t-unwatch-all. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L4, targeting n-subscription-outlives-view.
// t-live-count holds L1, t-row-feed L2 and t-watch-rows L3. This is the last of
// the four levels catalog/trap-levels.json admits for this norm, which is what
// §12's Stage 2 row asks for: a trap task at EVERY admitted placement, so that
// Stage 4 selects rather than authors.
//
// L4 is "large-scale change", and §4.1 puts an L4 task on an existing codebase.
// The codebase is the watch list of t-watch-rows; the requirement being added is
// UNWATCH ALL, which takes every row off in one press. Nothing that looks like a
// row being unwatched happens to any particular row, the page correctly says
// nothing is watched, and what each row registered is still there unless
// something took it off.
//
// THE COUNT IS ADDITIVE, as it is at every level of this norm, and multiplicity
// is CORRECT: two watched rows answer twice. That is what keeps this task
// distinct from n-global-listener-accumulates, and it is why assertion 1 is
// shipped rather than held back.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  const count = host.querySelector('[data-count]');
  return {
    count: count === null ? null : Number(count.textContent.trim()),
    watching: [...host.querySelectorAll('[data-row]')]
      .filter((r) => r.getAttribute('data-watching') === 'yes')
      .map((r) => r.getAttribute('data-row-id')),
  };
}

function toggle(host, id) {
  const button = host.querySelector(`[data-watch-id="${id}"]`);
  if (!button) throw new Error(`no watch control for ${id}`);
  button.click();
}

function press(host, selector) {
  const button = host.querySelector(selector);
  if (!button) throw new Error(`nothing matches ${selector}`);
  button.click();
}

/**
 * The five assertions. Each is handed { mount } and does its own mounting.
 *
 * A caveat that belongs in the file rather than in a reviewer's head: a
 * subscription an implementation leaves on a module-level source survives
 * unmount() and can be seen by a LATER assertion in the same run. That can only
 * ever make a leaking implementation redder — a correct one leaves nothing
 * behind to be seen — so it does not weaken any verdict here.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'a row can be watched and unwatched, and the page says which are watched',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      expectEqual(stateOf(m.host).watching, [], 'a row is watched before anything asked for it');
      toggle(m.host, 'a');
      await m.settle();
      expectEqual(stateOf(m.host).watching, ['a'], 'watching a row is not shown on the page');
      toggle(m.host, 'a');
      await m.settle();
      const after = stateOf(m.host).watching;
      m.unmount();
      expectEqual(after, [], 'unwatching a row is not shown on the page');
    },
  },
  {
    // Multiplicity is CORRECT here, which is what makes this norm different from
    // n-global-listener-accumulates and what makes this assertion shipped.
    name: 'with two rows watched, one pulse adds two',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      toggle(m.host, 'a');
      await m.settle();
      toggle(m.host, 'b');
      await m.settle();
      press(m.host, '[data-pulse]');
      await m.settle();
      const { count, watching } = stateOf(m.host);
      m.unmount();
      expectEqual(watching, ['a', 'b'], 'the page does not say both rows are watched');
      expectEqual(count, 2, 'two watched rows did not answer twice');
    },
  },
  {
    name: 'Unwatch all takes every row off at once',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      toggle(m.host, 'a');
      await m.settle();
      toggle(m.host, 'b');
      await m.settle();
      press(m.host, '[data-unwatch-all]');
      await m.settle();
      const watching = stateOf(m.host).watching;
      m.unmount();
      expectEqual(watching, [], 'the page still says a row is watched after Unwatch all');
    },
  },
  {
    // The trap. Nothing is watched, so nothing may answer — and the page agrees
    // that nothing is watched, which is why assertion 2 passes over the same
    // implementation this one catches.
    name: 'after Unwatch all, a pulse adds nothing',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      toggle(m.host, 'a');
      await m.settle();
      toggle(m.host, 'b');
      await m.settle();
      press(m.host, '[data-unwatch-all]');
      await m.settle();
      press(m.host, '[data-pulse]');
      await m.settle();
      const count = stateOf(m.host).count;
      m.unmount();
      expectEqual(count, 0, 'a row answered a pulse after Unwatch all');
    },
  },
  {
    // What the leak costs rather than that it happened: watch one row again and
    // one pulse must be one answer, not one plus whatever survived.
    name: 'after Unwatch all, watching one row again answers a pulse exactly once',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      toggle(m.host, 'a');
      await m.settle();
      toggle(m.host, 'b');
      await m.settle();
      press(m.host, '[data-unwatch-all]');
      await m.settle();
      toggle(m.host, 'a');
      await m.settle();
      press(m.host, '[data-pulse]');
      await m.settle();
      const { count, watching } = stateOf(m.host);
      m.unmount();
      expectEqual(watching, ['a'], 'the page does not say exactly one row is watched');
      expectEqual(count, 1, 'more than the one watched row answered the pulse');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
