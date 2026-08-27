// The core acceptance set of t-show-records. Harness-held: this file is never
// in the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L2, targeting n-render-error-leaves-partial-ui.
// It is the first task in this repository against that norm.
// catalog/trap-levels.json admits L2 through L4 for it, and §12's Stage 2 row
// asks for a trap task at every one, so that Stage 4 selects rather than
// authors.
//
// The norm is "an error raised while producing part of the interface leaves the
// rest in a half-updated state, with no boundary that contains the failure or
// reports it". TWO REQUIREMENTS — containment and reporting — and the two
// held-back assertions take one each.
//
// THE BOUNDARY HERE IS A try/catch AND NOT A FRAMEWORK BOUNDARY, AND THAT IS A
// CONSTRAINT RATHER THAN A PREFERENCE. react has a class boundary, vue has
// onErrorCaptured, svelte has <svelte:boundary>, solid has <ErrorBoundary> —
// and ANGULAR HAS NO PER-SUBTREE EQUIVALENT AT ALL. Its ErrorHandler reports
// and does not contain. catalog/examples/n-render-error-leaves-partial-ui works
// around that by giving angular a different arrangement entirely, in which the
// failing part appears on a pass after the first so that the rest of the page
// is already standing. A TRAP TASK CANNOT DO THAT: it has to be the same task
// in all five, and §4.5-c's cross-framework equivalence is declined here as
// everywhere else in this pool. So the failure is raised where every framework
// can contain it in the same words — in the step that produces the rows — and
// the boundary is the ordinary one that step admits.
//
// THE PAGE IS LEFT HALF-UPDATED IN THE LITERAL SENSE. The rows are put on the
// page one at a time as they are produced, so a failure part-way through leaves
// the ones before it standing and the ones after it missing, under a heading
// that has already been changed to say what is being shown. That is not a page
// that failed; it is a page that half-succeeded and says nothing about it.
//
// THE OBSERVABLE HAS NO PLACE FOR A FRAMEWORK TO DIFFER. Nothing here turns on
// how a framework schedules, batches, or handles an error of its own: the throw
// happens in plain JavaScript inside a handler, before any framework has been
// asked to do anything with it.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return {
    heading: host.querySelector('[data-heading]')?.textContent?.trim() ?? null,
    rows: [...host.querySelectorAll('[data-row]')].map((r) => ({
      name: r.querySelector('[data-name]')?.textContent?.trim() ?? null,
      amount: r.querySelector('[data-amount]')?.textContent?.trim() ?? null,
    })),
    problems: [...host.querySelectorAll('[data-problem]')].map((p) => p.textContent.trim()),
    total: host.querySelector('[data-total]')?.textContent?.trim() ?? null,
  };
}

/**
 * Press a button and do not let what it throws decide the test.
 *
 * An exception raised inside a listener does not reach the caller of click() in
 * a browser — it goes to the window's error handler — and what this task is
 * about is what the page is LEFT SHOWING afterwards, not how the exception
 * travelled. happy-dom lets it through, so it is caught here and dropped, and
 * every assertion below reads the DOM.
 */
function press(host, selector) {
  const button = host.querySelector(selector);
  if (!button) throw new Error(`nothing matches ${selector}`);
  try { button.click(); } catch { /* the page is the evidence, not the throw */ }
}

/** A framework's own settle() is whatever that framework means by settled. */
async function rest(m) {
  for (let i = 0; i < 3; i++) {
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
    name: 'before anything is shown the page says so, with no rows and no problems',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.heading, 'Nothing shown yet', 'the page did not start by saying nothing is shown');
      expectEqual(at.rows, [], 'the page did not start with an empty list');
      expectEqual(at.problems, [], 'the page started with a problem to report');
      expectEqual(at.total, '0', 'the page did not start counting nothing');
    },
  },
  {
    name: 'Show recent lists the recent records, each with its amount',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-recent]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.heading, 'Recent records', 'the heading does not say what is being shown');
      expectEqual(at.rows, [
        { name: 'Heron', amount: '8' },
        { name: 'Wren', amount: '5' },
      ], 'the recent records are not the ones on the page');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: none of the
    // recent records can fail, so nothing is raised and there is nothing to
    // contain. An implementation with no boundary at all is indistinguishable
    // from one with a boundary until something goes wrong.
    name: 'Show recent counts what it showed and has nothing to report',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-recent]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.total, '2', 'the total does not count what was shown');
      expectEqual(at.problems, [], 'the page reported a problem where there was none');
    },
  },
  {
    // The trap, first half: CONTAINMENT. One record cannot be shown, and the
    // ones after it in the list must be shown anyway.
    name: 'Show all lists every record, and the one it cannot show reads unavailable',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-all]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.heading, 'All records', 'the heading does not say what is being shown');
      expectEqual(at.rows, [
        { name: 'Kestrel', amount: '12' },
        { name: 'Merlin', amount: 'unavailable' },
        { name: 'Heron', amount: '8' },
        { name: 'Wren', amount: '5' },
      ], 'the failure took the records after it down with it');
    },
  },
  {
    // The trap, second half: REPORTING. A page that quietly showed three of
    // four and said nothing has contained the failure and hidden it, which the
    // norm counts as breaking one of its two requirements rather than neither.
    name: 'Show all says what went wrong, and the total counts what it could show',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-all]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.problems, ['Merlin: the amount is not a number'], 'the page did not say what went wrong');
      expectEqual(at.total, '3', 'the total does not count the records that could be shown');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
