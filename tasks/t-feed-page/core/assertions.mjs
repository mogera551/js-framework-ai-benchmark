// The core acceptance set of t-feed-page. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5-c's fourth constraint — cross-framework
// equivalence of the split — applies to this task in full: it is one of the
// framework-independent scored tasks, not a trap.
//
// Migration at L3. §4.1's Migration is "Rewrite old-version API code to the
// current version", and its L3 is "API communication, loading / failure
// handling, routing, persistence, adding tests" — so the boundary this task
// crosses is the one that matters at that level: HOW EACH FRAMEWORK SAYS YOU
// LOAD DATA. tasks/t-stock-list crosses the same version boundary over a CRUD
// page; this one crosses it over a lifecycle, which is where the five
// frameworks differ most and where a mechanical rewrite is least likely to
// work.
//
// EVERY ASSERTION PASSES ON THE STARTING TREE TOO, because a migration does not
// change behaviour. tasks/t-stock-list's assertions file gives the whole of
// that reasoning and §5.2-T is where it comes from.
//
// THE TRANSPORT IS HANDED TO THE ASSERTIONS. A page that loads has to be able
// to fail, and a failure that depends on a network is not a failure a test can
// arrange. src/lib/transport.ts is the seam: the assertions say what the next
// answer is and when it arrives, and the page does not know the difference.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return {
    state: host.querySelector('[data-state]')?.textContent?.trim() ?? null,
    problem: host.querySelector('[data-problem]')?.textContent?.trim() ?? null,
    posts: [...host.querySelectorAll('[data-post]')]
      .map((p) => p.querySelector('[data-title]')?.textContent?.trim() ?? null),
  };
}

function press(host, selector) {
  const button = host.querySelector(selector);
  if (!button) throw new Error(`nothing matches ${selector}`);
  button.click();
}

/** A framework's own settle() is whatever that framework means by settled. */
async function rest(m) {
  for (let i = 0; i < 5; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await m.settle();
  }
}

/**
 * EVERY ASSERTION LETS THE PAGE'S OWN FIRST LOAD FINISH BEFORE IT ARRANGES
 * ANYTHING, and then makes the page ask again. That is not ceremony. The page
 * loads as soon as it is shown, and WHEN "as soon as it is shown" happens is a
 * property of the framework: react's useEffect runs after the commit, so a
 * transport arranged straight after mount() wins the race; vue's onMounted,
 * solid's createEffect and createResource, and angular's ngOnInit all run
 * during the mount itself, so the page has already asked and get() has already
 * captured the answer that was standing at the time.
 *
 * Measured, not reasoned about: the first version of this file arranged the
 * transport after mounting and read the result. React passed all five. Vue,
 * solid and angular each failed the same two, on a REFERENCE IMPLEMENTATION
 * that was correct — the assertions were reading a page that had asked before
 * they had answered. §148 and §149 record the same shape from the other
 * direction, where what counts as a behaviour change turned out to be
 * framework-dependent; this is what it looks like when the assertion, and not
 * the implementation, is the thing that differs.
 *
 * The five assertions. Each is handed { mount } and does its own mounting, so
 * one failing assertion cannot leave state behind that decides another — and
 * the transport is reset between them, since one assertion's queued answer
 * would otherwise be another's.
 *
 * mount() returns { host, settle, unmount, transport }, where transport is the
 * same module the page loads through: { answerWith, failWith, reset }.
 */
export const CORE = [
  {
    // WHAT A PAGE SHOWS WHILE IT IS REFRESHING. Saying "loading" is half of it;
    // the other half is not going blank, because a page that empties itself the
    // moment a refresh starts flickers every time it reloads. Both halves are
    // src/lib/feed.ts's asking(), which keeps what was shown and changes only
    // the state — and which is also what makes "a load replaces" a claim the
    // module can be wrong about. An earlier version of this task cleared the
    // posts in each component instead, and the inequivalent pair written to
    // catch an APPENDING load passed the core set: appending to nothing is
    // replacing.
    name: 'the page says it is loading while it is, goes on showing what it had, and stops when the answer arrives',
    async run({ mount }) {
      const m = mount();
      m.transport.reset();
      await rest(m);
      m.transport.answerWith([{ id: '1', title: 'The first post' }]);
      press(m.host, '[data-again]');
      await rest(m);
      const before = stateOf(m.host);

      m.transport.answerWith([{ id: '2', title: 'The second post' }], { held: true });
      press(m.host, '[data-again]');
      await m.settle();
      const during = stateOf(m.host);
      m.transport.release();
      await rest(m);
      const after = stateOf(m.host);
      m.unmount();

      expectEqual(before.posts, ['The first post'], 'the first answer did not arrive');
      expectEqual(during.state, 'loading', 'the page did not say it was loading while it was');
      expectEqual(during.posts, ['The first post'], 'the page went blank while it was refreshing');
      expectEqual(after.state, 'ready', 'the page did not stop saying it was loading');
      expectEqual(after.posts, ['The second post'], 'the answer that arrived is not what is shown');
    },
  },
  {
    name: 'what comes back is on the page in the order it came, and the page says it is ready',
    async run({ mount }) {
      const m = mount();
      m.transport.reset();
      await rest(m);
      m.transport.answerWith([
        { id: '1', title: 'The first post' },
        { id: '2', title: 'The second post' },
        { id: '3', title: 'The third post' },
      ]);
      press(m.host, '[data-again]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.posts, ['The first post', 'The second post', 'The third post'],
        'what came back is not on the page in the order it came');
      expectEqual(at.state, 'ready', 'the page did not say it was ready');
      expectEqual(at.problem, '', 'the page reported a problem it did not have');
    },
  },
  {
    // The failure the field produces and a demo does not. What matters is not
    // only that the problem is reported but that the page STOPS SAYING IT IS
    // LOADING: a page stuck on loading is the failure mode a reader cannot tell
    // from a slow network.
    name: 'a failure is reported, and the page is not left saying it is loading',
    async run({ mount }) {
      const m = mount();
      m.transport.reset();
      await rest(m);
      m.transport.failWith('the feed could not be reached');
      press(m.host, '[data-again]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.state, 'failed', 'the page did not say it had failed');
      expectEqual(at.problem, 'the feed could not be reached', 'the page did not say what went wrong');
      expectEqual(at.posts, [], 'the page showed posts after a failure');
    },
  },
  {
    name: 'asking again after a failure loads, and the failure is no longer reported',
    async run({ mount }) {
      const m = mount();
      m.transport.reset();
      await rest(m);
      m.transport.failWith('the feed could not be reached');
      press(m.host, '[data-again]');
      await rest(m);
      const failed = stateOf(m.host);
      m.transport.answerWith([{ id: '1', title: 'The first post' }]);
      press(m.host, '[data-again]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(failed.state, 'failed', 'the page did not fail when it was made to');
      expectEqual(at.posts, ['The first post'], 'asking again did not load');
      expectEqual(at.state, 'ready', 'the page did not say it was ready after asking again');
      expectEqual(at.problem, '', 'the page still reported a problem it no longer had');
    },
  },
  {
    // A reload REPLACES. The failure this catches is the one where each load
    // appends, which looks right the first time and wrong every time after.
    name: 'asking again replaces what is shown rather than adding to it',
    async run({ mount }) {
      const m = mount();
      m.transport.reset();
      await rest(m);
      m.transport.answerWith([
        { id: '1', title: 'The first post' },
        { id: '2', title: 'The second post' },
      ]);
      press(m.host, '[data-again]');
      await rest(m);
      m.transport.answerWith([{ id: '3', title: 'The third post' }]);
      press(m.host, '[data-again]');
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.posts, ['The third post'],
        'asking again added to what was shown rather than replacing it');
      expectEqual(at.state, 'ready', 'the page did not say it was ready');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
