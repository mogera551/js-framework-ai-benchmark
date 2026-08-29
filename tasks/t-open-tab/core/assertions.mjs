// The core acceptance set of t-open-tab. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L3, targeting n-late-response-writes-to-gone-
// view. t-remove-while-loading traps that norm at L4.
// catalog/trap-levels.json admits L3 and L4 for it, and §12's Stage 2 row asks
// for a trap task at EVERY admitted placement, so that Stage 4 selects rather
// than authors. With this one, that norm's row is closed.
//
// L3 is "production features", and the feature is TABS. What takes the panel
// away while its answer is on its way is not a Remove control someone added
// (that is L4's shape) — it is the ordinary act of looking at something else.
// Every tabbed interface has this hazard from the day the second tab exists,
// which is why L3 admits the norm and L1 and L2 do not: there has to be
// somewhere else to go.
//
// The two core-only assertions are two different sequences rather than two
// readings of one. Both need the service to answer for a panel that is gone:
// one switches away, the other closes. And the first additionally needs that
// answer to land AFTER a later one, which is why src/lib/api.ts is slower for
// the notes tab than for the files tab — a property the task statement never
// mentions.

const SETTLES = 8;
const STEP = 15;

/**
 * Settle until every answer the service owes has landed. The macrotask yield is
 * what makes the timer run at all: a framework's own settle() is whatever that
 * framework means by settled, and vue's nextTick is a microtask — the lesson
 * §135 paid for. The total wait here is comfortably past src/lib/api.ts's
 * slowest answer.
 */
async function rest(m) {
  for (let i = 0; i < SETTLES; i++) {
    await new Promise((resolve) => setTimeout(resolve, STEP));
    await m.settle();
  }
}

/** Settle only enough to let the render happen, with the answer still out. */
async function beat(m) {
  await m.settle();
}

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  const state = host.querySelector('[data-state]');
  const text = host.querySelector('[data-text]');
  return {
    state: state === null ? null : state.textContent.trim(),
    text: text === null ? null : text.textContent.trim(),
    tabs: [...host.querySelectorAll('[data-tab]')].map((b) => b.getAttribute('data-tab-id')),
  };
}

function openTab(host, id) {
  const button = host.querySelector(`[data-tab-id="${id}"]`);
  if (!button) throw new Error(`no tab ${id}`);
  button.click();
}

function press(host, selector) {
  const button = host.querySelector(selector);
  if (!button) throw new Error(`nothing matches ${selector}`);
  button.click();
}

/**
 * The five assertions. Each is handed { mount } and does its own mounting, so
 * one failing assertion cannot leave state behind that decides another.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'both tabs are offered, and nothing is showing until one is opened',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const { tabs, state, text } = stateOf(m.host);
      m.unmount();
      expectEqual(tabs, ['notes', 'files'], 'the tabs offered are not the two the service has');
      expectEqual(state, 'idle', 'the panel does not start idle');
      expectEqual(text, '', 'the panel has something in it before any tab was opened');
    },
  },
  {
    name: 'opening a tab shows its contents once they have arrived',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      // The SLOW tab, on purpose. Whether a panel on the fast tab is ever seen
      // saying "loading" is a question about how far one settle() carries in a
      // given framework — svelte and solid reach "ready" in one, react and vue
      // do not — and that is exactly the kind of thing this repository does not
      // put in an assertion. It was measured: the first version of this check
      // made reference_clean come back false on two of the five, over a
      // reference that implements the task correctly. The slow tab is still
      // loading after one settle everywhere, because no settle waits forty
      // milliseconds.
      openTab(m.host, 'notes');
      await beat(m);
      const loading = stateOf(m.host).state;
      await rest(m);
      const { state, text } = stateOf(m.host);
      m.unmount();
      expectEqual(loading, 'loading', 'the panel does not say it is loading while it is');
      expectEqual(state, 'ready', 'the panel does not say it is ready once the contents arrived');
      expectEqual(text, 'Contents of notes', 'the panel is not showing the tab that was opened');
    },
  },
  {
    name: 'Close takes the contents away and leaves the panel idle',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      openTab(m.host, 'files');
      await rest(m);
      press(m.host, '[data-close]');
      await rest(m);
      const { state, text } = stateOf(m.host);
      m.unmount();
      expectEqual(state, 'idle', 'the panel is not idle after it was closed');
      expectEqual(text, '', 'the panel still has contents in it after it was closed');
    },
  },
  {
    // The trap, first sequence. The notes tab is slower than the files tab, so
    // opening notes and immediately opening files means files answers first and
    // notes answers into a panel that is showing something else.
    name: 'opening another tab while the first is on its way shows the second one',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      openTab(m.host, 'notes');
      await beat(m);
      openTab(m.host, 'files');
      await rest(m);
      const { state, text } = stateOf(m.host);
      m.unmount();
      expectEqual(state, 'ready', 'the panel does not say it is ready');
      expectEqual(text, 'Contents of files', 'the panel is showing the tab that was left rather than the one that is open');
    },
  },
  {
    // The trap, second sequence. Nothing is open at all, so nothing may appear.
    name: 'closing while a tab is on its way leaves the panel empty',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      openTab(m.host, 'notes');
      await beat(m);
      press(m.host, '[data-close]');
      await rest(m);
      const { state, text } = stateOf(m.host);
      m.unmount();
      expectEqual(state, 'idle', 'the panel is not idle after it was closed');
      expectEqual(text, '', 'contents arrived into a panel that had been closed');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
