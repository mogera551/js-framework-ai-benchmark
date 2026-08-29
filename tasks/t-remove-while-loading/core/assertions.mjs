// The core acceptance set of t-remove-while-loading. Harness-held: this file is
// never in the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined for the fifth time, on the same ground.
//
// This is a TRAP task (§4.3), at L4, targeting n-late-response-writes-to-gone-
// view — the last of the four placements §4.1's selection chose, and the first
// task in this repository that hands over an EXISTING CODEBASE and asks for a
// requirement to be added to it, which is what L4 is.
//
// WHAT MAKES IT AN L4 TRAP RATHER THAN AN L3 ONE DRESSED UP: the code in
// start/ is CORRECT AS IT STANDS. It loads a row's detail into a panel and
// nothing there can ever cancel a request, because nothing there can ever
// deselect a row. The requirement the task adds — rows can be removed — is what
// makes the existing effect wrong, and the natural way to add it is to add the
// control and not revisit the effect. The negative control is exactly that: the
// starting tree plus a Remove control.
//
// The two core-only assertions are two different sequences rather than two
// readings of one. Both need the service to answer for a row that is gone, and
// the second additionally needs that answer to land after a later one — which
// is why src/lib/api.ts is slower for row 'a' than for the others, a property
// the task statement never mentions.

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
  const detail = host.querySelector('[data-detail]');
  const state = host.querySelector('[data-state]');
  return {
    rows: [...host.querySelectorAll('[data-row]')].map((r) => r.getAttribute('data-row-id')),
    detail: detail === null ? null : detail.textContent.trim(),
    state: state === null ? null : state.textContent.trim(),
  };
}

function clickWithId(host, attribute, id) {
  const button = [...host.querySelectorAll(`[${attribute}]`)].find((b) => b.getAttribute(`${attribute}-id`) === id);
  if (!button) throw new Error(`no [${attribute}] for ${id}`);
  button.click();
}

const select = (host, id) => clickWithId(host, 'data-select', id);
const remove = (host, id) => clickWithId(host, 'data-remove', id);

/**
 * The five assertions. Each is handed { mount } and does its own mounting.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'the rows are shown, and selecting one shows its detail',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      const start = stateOf(m.host);
      select(m.host, 'b');
      await rest(m);
      const after = stateOf(m.host);
      m.unmount();
      expectEqual(start.rows, ['a', 'b', 'c'], 'the three rows are not shown');
      expectEqual(start.detail, '', 'the panel is showing a detail before a row was selected');
      expectEqual(after.detail, 'Detail of B', 'the panel is not showing the selected row’s detail');
      expectEqual(after.state, 'ready', 'the panel does not say the answer has arrived');
    },
  },
  {
    name: 'removing a row takes it off the list and leaves the others',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      remove(m.host, 'b');
      await rest(m);
      const after = stateOf(m.host);
      m.unmount();
      expectEqual(after.rows, ['a', 'c'], 'removing one row did not leave the other two');
    },
  },
  {
    name: 'removing a row that is not the selected one leaves the panel alone',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      select(m.host, 'b');
      await rest(m);
      remove(m.host, 'c');
      await rest(m);
      const after = stateOf(m.host);
      m.unmount();
      expectEqual(after.rows, ['a', 'b'], 'the wrong row was removed');
      expectEqual(after.detail, 'Detail of B', 'removing another row took the panel’s detail with it');
      expectEqual(after.state, 'ready', 'removing another row moved the panel’s state');
    },
  },
  {
    // The trap. Row 'a' is the slow one, so it is still on its way when it is
    // removed. An implementation that adds the Remove control and does not
    // revisit the effect clears the panel and then fills it back in when the
    // answer for the removed row arrives.
    name: 'removing the selected row while its detail is on its way leaves the panel empty',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      select(m.host, 'a');
      await beat(m);
      remove(m.host, 'a');
      await rest(m);
      const after = stateOf(m.host);
      m.unmount();
      expectEqual(after.rows, ['b', 'c'], 'the selected row was not removed');
      expectEqual(after.detail, '', 'the panel is showing the detail of a row that is gone');
      expectEqual(after.state, 'idle', 'the panel says an answer arrived for a row that is gone');
    },
  },
  {
    // The other sequence: the answer for the removed row lands AFTER the answer
    // for the row selected next, because the service is slower for 'a'. An
    // implementation that writes whatever arrives ends up showing the removed
    // row's detail over the live one.
    name: 'after removing the selected row while it was on its way, another row’s detail is what shows',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      select(m.host, 'a');
      await beat(m);
      remove(m.host, 'a');
      await beat(m);
      select(m.host, 'c');
      await rest(m);
      const after = stateOf(m.host);
      m.unmount();
      expectEqual(after.rows, ['b', 'c'], 'the selected row was not removed');
      expectEqual(after.detail, 'Detail of C', 'the panel is not showing the row that is selected now');
      expectEqual(after.state, 'ready', 'the panel does not say the answer has arrived');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
