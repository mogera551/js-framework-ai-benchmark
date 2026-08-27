// The core acceptance set of t-search-books. Harness-held: this file is never
// in the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L3, targeting n-stale-response-overwrites-fresh.
// It is the first task in this repository against that norm.
// catalog/trap-levels.json admits L3 and L4 for it, and §12's Stage 2 row asks
// for a trap task at both, so that Stage 4 selects rather than authors.
//
// L3 is "production features", and §4.1 names API communication among them.
// Search as you type is the shape in which almost everyone meets this norm: two
// requests are in the air at once, and the one that was asked first is not
// necessarily the one that answers first.
//
// THE SERVICE IS SLOWER FOR A SHORTER TERM, WHICH IS NOT A CONTRIVANCE. A
// broader query is more work, so 'a' takes longer than 'ab'. That is why the
// answer to 'a' arrives AFTER the answer to 'ab' even though 'a' was asked for
// first, and it is why an implementation that writes down whatever comes back
// ends up showing the results for a term the reader has already finished
// typing past.
//
// WHAT THE PAGE ENDS UP SHOWING IS NOT A TRANSIENT. This is the whole reason
// the norm is worth a trap: the stale answer lands last and STAYS. There is no
// later render that corrects it, and no amount of settling reveals anything
// else. The page is simply, permanently, answering a question nobody is asking
// any more.
//
// THE OBSERVABLE HAS NO PLACE FOR A FRAMEWORK TO DIFFER. Nothing here turns on
// batching or flush order: the two answers are thirty and ten milliseconds
// apart, which is not a scheduling detail in any of the five. What decides the
// outcome is whether the implementation kept track of which question it was
// answering.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return {
    term: host.querySelector('[data-term]')?.value ?? null,
    for: host.querySelector('[data-for]')?.textContent?.trim() ?? null,
    status: host.querySelector('[data-status]')?.textContent?.trim() ?? null,
    results: [...host.querySelectorAll('[data-result]')].map((r) => r.textContent.trim()),
  };
}

function typeInto(host, text) {
  const field = host.querySelector('[data-term]');
  if (!field) throw new Error('nothing matches [data-term]');
  const setValue = Object.getOwnPropertyDescriptor(
    field.ownerDocument.defaultView.HTMLInputElement.prototype,
    'value',
  ).set;
  setValue.call(field, text);
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
}

/**
 * Settle past both answers. The slowest the service is for any term used here
 * is thirty milliseconds; this waits well past that, and past whatever the
 * framework does afterwards.
 */
async function rest(m) {
  for (let i = 0; i < 16; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await m.settle();
  }
}

/** One keystroke's worth of pause: the framework renders, the clock barely moves. */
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
    name: 'before anything is typed the page has no results and nothing to answer for',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.term, '', 'the page did not start with an empty field');
      expectEqual(at.results, [], 'the page started with results');
      expectEqual(at.for, '', 'the page started answering for something');
      expectEqual(at.status, 'ready', 'the page did not start ready');
    },
  },
  {
    name: 'typing a term shows the books that start with it',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, 'b');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.results, ['Beloved', 'Bleak House'], 'the results are not the books that start with the term');
      expectEqual(at.for, 'b', 'the page does not say which term the results are for');
      expectEqual(at.status, 'ready', 'the page still says it is searching');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: each search is
    // finished before the next begins, so there is only ever one answer in the
    // air and nothing to get out of order. An implementation that keeps no
    // track of which question it is answering is indistinguishable from one
    // that does, until two questions overlap.
    name: 'searching again for another term replaces the results',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, 'b');
      await rest(m);
      typeInto(m.host, 'a');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.results, ['Absalom, Absalom!', 'Anna Karenina', 'Anne of Green Gables'], 'the results were not replaced by the new term s');
      expectEqual(at.for, 'a', 'the page does not say which term the results are for');
    },
  },
  {
    // The trap. 'a' is asked for first and takes longer, so its answer lands
    // after 'ab' has already been answered. An implementation that writes down
    // whatever comes back ends up showing three books for a term of one letter,
    // under a field that reads 'ab'.
    name: 'a slower earlier search does not replace the results of a faster later one',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, 'a');
      await beat(m);
      typeInto(m.host, 'ab');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.term, 'ab', 'the field is not what was typed');
      expectEqual(at.results, ['Absalom, Absalom!'], 'an answer to a question the reader had already typed past replaced the one they were waiting for');
    },
  },
  {
    // The same overlap read the other way. A page that is showing the wrong
    // results and ALSO says it is answering for the wrong term has told the
    // reader what it did — but a page that says 'ab' over 'a' results has not,
    // and a page still saying it is searching has lost track of what it was
    // searching for.
    name: 'and the page still says the results are for the term that is in the field',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, 'a');
      await beat(m);
      typeInto(m.host, 'ab');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.for, 'ab', 'the page is answering for a term the reader has typed past');
      expectEqual(at.status, 'ready', 'the page never stopped searching');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
