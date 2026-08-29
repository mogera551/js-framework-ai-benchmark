// The core acceptance set of t-filter-books. Harness-held: this file is never
// in the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L4, targeting n-stale-response-overwrites-fresh.
// t-search-books holds L3. This is the last of the two levels
// catalog/trap-levels.json admits for it, and §12's Stage 2 row asks for a trap
// task at both, so that Stage 4 selects rather than authors.
//
// L4 is "large-scale change", and §4.1 puts an L4 task on an existing codebase.
// The codebase is a page that lists books and re-fetches them when a button is
// pressed. The requirement being added is TWO CONTROLS — a category and an
// order — that ask again as soon as they are changed.
//
// THE GUARD IS NOT MISSING HERE. IT IS SCOPED TOO NARROWLY. That is what
// separates this placement from t-search-books at L3, where the control simply
// does not check whether the answer is still wanted. Here it checks — and it
// checks against a number kept PER CONTROL. The answer to the category's last
// question is still the category's latest answer, so it is written down; it is
// just no longer the page's latest answer, because the order has asked
// something newer since.
//
// That is the mistake an implementation makes AFTER it has learnt about this
// norm. One control, one counter, is the obvious thing to write, and it is
// right until a second control exists. §4.1's L4 is adding a requirement to an
// existing codebase, and adding the second control is exactly what turns a
// correct guard into a wrong one.
//
// THE SERVICE IS SLOWER FOR A BROADER CATEGORY, which is not a contrivance:
// more books is more work. So a question about "all" answers after a question
// about "fiction" that was asked later, and nothing about that ordering is
// under the page's control.
//
// THE OBSERVABLE HAS NO PLACE FOR A FRAMEWORK TO DIFFER. The two answers are
// forty and five milliseconds apart, which is not a scheduling detail in any of
// the five, and what the page is left showing is permanent.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return {
    showing: host.querySelector('[data-showing]')?.textContent?.trim() ?? null,
    status: host.querySelector('[data-status]')?.textContent?.trim() ?? null,
    titles: [...host.querySelectorAll('[data-title]')].map((t) => t.textContent.trim()),
  };
}

function choose(host, selector, value) {
  const button = host.querySelector(`${selector}[data-value="${value}"]`);
  if (!button) throw new Error(`nothing matches ${selector} with value ${value}`);
  button.click();
}

/** Settle past both answers: the slowest the service is here is forty. */
async function rest(m) {
  for (let i = 0; i < 20; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await m.settle();
  }
}

/** One press's worth of pause: the framework renders, the clock barely moves. */
async function beat(m) {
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
    name: 'the page opens on all books by title',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.showing, 'all by title', 'the page does not say what it is showing');
      expectEqual(at.status, 'ready', 'the page never finished its first fetch');
      expectEqual(at.titles, ['Beloved', 'Bleak House', 'Ode to a Nightingale', 'The Waste Land'],
        'the page did not open on all the books in title order');
    },
  },
  {
    name: 'changing the order asks again and shows the new order',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      choose(m.host, '[data-order]', 'year');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.showing, 'all by year', 'the page does not say what it is showing');
      expectEqual(at.titles, ['Ode to a Nightingale', 'Bleak House', 'The Waste Land', 'Beloved'],
        'changing the order did not reorder the books');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: each question is
    // answered before the next is asked, so there is only ever one answer in
    // the air and it makes no difference how narrowly a guard is scoped.
    name: 'changing the category asks again and shows the new set',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      choose(m.host, '[data-category]', 'fiction');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.showing, 'fiction by title', 'the page does not say what it is showing');
      expectEqual(at.titles, ['Beloved', 'Bleak House'], 'changing the category did not narrow the books');
    },
  },
  {
    // The trap. The order is changed first and asks a slow question about all
    // the books; the category is changed a moment later and asks a fast one
    // about fiction. The fast answer arrives first and is right. The slow one
    // arrives second — still the latest answer its OWN control asked for — and
    // an implementation that counts per control writes it down.
    name: 'a slower question asked by one control does not replace a faster one asked by the other',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      choose(m.host, '[data-order]', 'year');
      await beat(m);
      choose(m.host, '[data-category]', 'fiction');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.titles, ['Bleak House', 'Beloved'],
        'an answer to a question the page had already moved past replaced the one it was waiting for');
    },
  },
  {
    // The same overlap read the other way: what the page SAYS it is showing.
    // A page listing every book while claiming to show fiction has not merely
    // shown the wrong thing, it has told the reader something untrue about it.
    name: 'and the page says which category and order the books on it are',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      choose(m.host, '[data-order]', 'year');
      await beat(m);
      choose(m.host, '[data-category]', 'fiction');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.showing, 'fiction by year', 'the page is describing a question it has already moved past');
      expectEqual(at.status, 'ready', 'the page never stopped fetching');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
