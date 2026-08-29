// The core acceptance set of t-load-sections. Harness-held: this file is never
// in the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L3, targeting n-render-error-leaves-partial-ui.
// t-show-records holds L2. catalog/trap-levels.json admits L2 through L4, and
// §12's Stage 2 row asks for a trap task at every one, so that Stage 4 selects
// rather than authors.
//
// L3 is "production features", and §4.1 names API communication and FAILURE
// HANDLING among them. Both are here: three sections are fetched from a
// service, and one of them comes back holding something the page cannot read.
//
// WHAT IS CONTAINED IS A SECTION AND NOT A ROW, which is what separates this
// placement from t-show-records at L2. There the failure was one row of one
// list and the rest of that list had to survive it. Here the three sections are
// independent things a page shows side by side, and a page that lets one of
// them take the other two down has done something worse than lose a row: it has
// made the failure of a part into the failure of the whole.
//
// AND THE FAILURE IS PART-WAY THROUGH A SEQUENCE OF FETCHES, so what the page
// is left showing depends on where in the sequence it stopped. Headlines is
// asked for first and arrives; weather is asked for second and cannot be read;
// sport is asked for third and, on an implementation with nothing to contain
// the second, is never asked for at all. One section loaded, one blank, one
// blank, and nothing said.
//
// THE BOUNDARY IS A try/catch AND NOT A FRAMEWORK BOUNDARY, for the reason
// t-show-records gives at length: angular has no per-subtree boundary, its
// ErrorHandler reports without containing, and a trap task has to be the same
// task in all five.
//
// BOTH IMPLEMENTATIONS END THE RUN WITH A catch, AND IT IS NOT THE ONE THING
// CHANGED. A rejected promise nobody handles is a property of the test runner
// rather than of the page, and it would decide the measurement instead of the
// page deciding it. So the same tail catch is in the reference and in the
// control, does nothing either way, and is commented as plumbing in both. What
// differs is the boundary AROUND EACH SECTION, and only that.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return {
    sections: [...host.querySelectorAll('[data-section]')].map((s) => ({
      name: s.querySelector('[data-section-name]')?.textContent?.trim() ?? null,
      text: s.querySelector('[data-section-text]')?.textContent?.trim() ?? null,
    })),
    problems: [...host.querySelectorAll('[data-problem]')].map((p) => p.textContent.trim()),
    loaded: host.querySelector('[data-loaded]')?.textContent?.trim() ?? null,
  };
}

/**
 * Press a button and do not let what it throws decide the test. What this task
 * is about is what the page is LEFT SHOWING, not how an exception travelled.
 */
function press(host, selector) {
  const button = host.querySelector(selector);
  if (!button) throw new Error(`nothing matches ${selector}`);
  try { button.click(); } catch { /* the page is the evidence, not the throw */ }
}

/** Settle past the service's own 10ms per section, three times over. */
async function rest(m) {
  for (let i = 0; i < 12; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await m.settle();
  }
}

/**
 * The five assertions. Each is handed { mount } and does its own mounting, so
 * one failing assertion cannot leave state behind that decides another.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'before anything is fetched all three sections are blank and nothing is reported',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.sections, [
        { name: 'headlines', text: 'not loaded' },
        { name: 'weather', text: 'not loaded' },
        { name: 'sport', text: 'not loaded' },
      ], 'the page did not start with three blank sections');
      expectEqual(at.problems, [], 'the page started with a problem to report');
      expectEqual(at.loaded, '0 of 3 loaded', 'the page did not start counting nothing');
    },
  },
  {
    name: 'Fetch headlines fills that section and leaves the other two alone',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-headlines]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.sections, [
        { name: 'headlines', text: 'Three stories' },
        { name: 'weather', text: 'not loaded' },
        { name: 'sport', text: 'not loaded' },
      ], 'fetching one section did not fill exactly that one');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: the section that
    // cannot be read was never asked for, so nothing was raised and there was
    // nothing to contain. An implementation with no boundary is
    // indistinguishable from one with a boundary until something goes wrong.
    name: 'Fetch headlines counts what it loaded and has nothing to report',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-headlines]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.loaded, '1 of 3 loaded', 'the count does not follow what was loaded');
      expectEqual(at.problems, [], 'the page reported a problem where there was none');
    },
  },
  {
    // The trap, first half: CONTAINMENT. Weather is asked for second and cannot
    // be read. Sport is asked for third and has nothing to do with it.
    name: 'Fetch everything fills the sections it can, and the one it cannot reads unavailable',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-all]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.sections, [
        { name: 'headlines', text: 'Three stories' },
        { name: 'weather', text: 'unavailable' },
        { name: 'sport', text: 'Two results' },
      ], 'one section that could not be read took the others down with it');
    },
  },
  {
    // The trap, second half: REPORTING. The page must name the section that
    // failed and say what went wrong with it. A page that showed one section of
    // three and said nothing has failed both halves at once.
    name: 'Fetch everything names the section that failed, and counts what it loaded',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-all]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.problems, ['weather: the reading is not text'], 'the page did not name the section that failed');
      expectEqual(at.loaded, '2 of 3 loaded', 'the count does not follow what was loaded');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
