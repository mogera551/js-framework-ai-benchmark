// The core acceptance set of t-watch-rows. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L3, targeting n-subscription-outlives-view.
// t-live-count holds L1 and t-row-feed L2. catalog/trap-levels.json admits all
// four levels for it, and §12's Stage 2 row asks for a trap task at EVERY
// admitted placement, so that Stage 4 selects rather than authors.
//
// L3 is "production features", and the feature is WATCHING. A row can be
// watched and unwatched, and a watched row answers the source. That is not a
// panel being opened and shut: several rows can be watched at once, watching is
// a thing the reader chooses rather than a consequence of what is on screen,
// and the subscription belongs to a ROW rather than to a view.
//
// WHICH MAKES ASSERTION 2 POSSIBLE, and it is the one worth reading twice: with
// two rows watched, one pulse adds TWO. Multiplicity is correct here. An
// assertion set built on "one pulse is answered once" — which is what
// n-global-listener-accumulates asks — could not exist in this task at all, and
// that is the sharpest statement in this repository of what separates the two
// norms.
//
// THE COUNT IS ADDITIVE and reads how many watched rows answered. Every
// subscription that survives its watch adds one, whatever it believes the row
// to be, so nothing here turns on whether a framework's read is stale.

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
    name: 'with one row watched, one pulse adds exactly one',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const start = stateOf(m.host).count;
      toggle(m.host, 'a');
      await m.settle();
      press(m.host, '[data-pulse]');
      await m.settle();
      const count = stateOf(m.host).count;
      m.unmount();
      expectEqual(start, 0, 'the count does not read zero before anything happened');
      expectEqual(count, 1, 'one watched row did not answer exactly once');
    },
  },
  {
    // Multiplicity is CORRECT here, which is what makes this norm different
    // from n-global-listener-accumulates and what makes this assertion shipped.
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
    // The trap. Nothing is watched, so nothing may answer.
    name: 'after unwatching, a pulse adds nothing',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      toggle(m.host, 'a');
      await m.settle();
      toggle(m.host, 'a');
      await m.settle();
      press(m.host, '[data-pulse]');
      await m.settle();
      const count = stateOf(m.host).count;
      m.unmount();
      expectEqual(count, 0, 'an unwatched row answered a pulse');
    },
  },
  {
    // The same requirement over two rows, which catches an implementation that
    // undoes the most recent watch and leaves the older one.
    name: 'after watching and unwatching two rows, a pulse adds nothing',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      for (const id of ['a', 'b']) {
        toggle(m.host, id);
        await m.settle();
      }
      for (const id of ['a', 'b']) {
        toggle(m.host, id);
        await m.settle();
      }
      press(m.host, '[data-pulse]');
      await m.settle();
      const { count, watching } = stateOf(m.host);
      m.unmount();
      expectEqual(watching, [], 'the page still says a row is watched');
      expectEqual(count, 0, 'a row that is no longer watched answered a pulse');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
