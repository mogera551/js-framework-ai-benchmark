// The core acceptance set of t-group-records. Harness-held: this file is never
// in the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L4, targeting n-render-error-leaves-partial-ui.
// t-show-records holds L2 and t-load-sections L3. This is the last of the three
// levels catalog/trap-levels.json admits for it — it does not admit L1 — and
// §12's Stage 2 row asks for a trap task at every one, so that Stage 4 selects
// rather than authors.
//
// L4 is "large-scale change", and §4.1 puts an L4 task on an existing codebase.
// The codebase is a page that groups records under headings and shows each
// one's amount, and falls over on the record whose amount was never a number.
// The requirement being added is that it should not.
//
// THE BOUNDARY IS NOT MISSING HERE. IT IS IN THE WRONG PLACE. That is what
// separates this placement from the two below it, where the control simply has
// no boundary at all. The list is NESTED — groups, each holding records — and a
// boundary put around the GROUP contains the failure perfectly well: nothing
// crashes, the other group is untouched, something is reported. It is still a
// violation, because the four records that could have been shown are not shown,
// and what is named is the group rather than the record.
//
// That is the version of this norm that survives review. "Wrap it in a
// try/catch" is advice an implementation can follow to the letter and still
// leave most of the interface missing, and an agent that has been told to
// handle a failure will often put the handler at the level that is easiest to
// write rather than the level that keeps the most of the page.
//
// The starting tree has NO boundary anywhere, so the requirement being added is
// genuinely "handle this" and not "handle it better". The trap is that there
// are two places to handle it and only one of them keeps the page.
//
// THE BOUNDARY IS A try/catch AND NOT A FRAMEWORK BOUNDARY, for the reason
// t-show-records gives at length: angular has no per-subtree boundary, its
// ErrorHandler reports without containing, and a trap task has to be the same
// task in all five.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return {
    groups: [...host.querySelectorAll('[data-group]')].map((g) => ({
      name: g.querySelector('[data-group-name]')?.textContent?.trim() ?? null,
      rows: [...g.querySelectorAll('[data-row]')].map((r) => ({
        name: r.querySelector('[data-name]')?.textContent?.trim() ?? null,
        amount: r.querySelector('[data-amount]')?.textContent?.trim() ?? null,
      })),
    })),
    problems: [...host.querySelectorAll('[data-problem]')].map((p) => p.textContent.trim()),
    total: host.querySelector('[data-total]')?.textContent?.trim() ?? null,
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
    name: 'before anything is shown there are no groups and nothing is reported',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.groups, [], 'the page did not start with nothing shown');
      expectEqual(at.problems, [], 'the page started with a problem to report');
      expectEqual(at.total, '0', 'the page did not start counting nothing');
    },
  },
  {
    name: 'Show fish lists that group with both of its records',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-fish]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.groups, [{
        name: 'Fish',
        rows: [
          { name: 'Trout', amount: '3' },
          { name: 'Perch', amount: '7' },
        ],
      }], 'the fish group is not on the page with both of its records');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: no record in the
    // fish group can fail, so nothing is raised and it makes no difference
    // where a boundary would have been.
    name: 'Show fish counts what it showed and has nothing to report',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-fish]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.total, '2', 'the total does not count what was shown');
      expectEqual(at.problems, [], 'the page reported a problem where there was none');
    },
  },
  {
    // The trap, first half. A boundary around the GROUP contains the failure
    // and loses the two records either side of it, which is the whole of what
    // this placement is about: containment that is real and still much too
    // wide.
    name: 'Show everything keeps every record of every group, and marks only the one it cannot show',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-all]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.groups, [
        {
          name: 'Birds',
          rows: [
            { name: 'Kestrel', amount: '12' },
            { name: 'Merlin', amount: 'unavailable' },
            { name: 'Heron', amount: '8' },
          ],
        },
        {
          name: 'Fish',
          rows: [
            { name: 'Trout', amount: '3' },
            { name: 'Perch', amount: '7' },
          ],
        },
      ], 'the record that could not be shown took its group down with it');
    },
  },
  {
    // The trap, second half. A page that named the group has reported
    // something, and something is not the same as what went wrong: a reader
    // told "Birds" cannot tell which bird, and the count says two where it
    // should say four.
    name: 'Show everything names the record that failed, and counts every record it could show',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-all]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.problems, ['Merlin: the amount is not a number'], 'the page did not name the record that failed');
      expectEqual(at.total, '4', 'the total does not count every record that could be shown');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
