// The core acceptance set of t-live-count. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L1, targeting n-subscription-outlives-view.
// It is the first task in this repository against that norm.
// catalog/trap-levels.json admits all four levels for it, and §12's Stage 2 row
// asks for a trap task at EVERY admitted placement, so that Stage 4 selects
// rather than authors.
//
// L1 is "minimal build", and this is the smallest thing the norm can be shown
// on: something that can be opened and shut, a source it listens to while it is
// open, and a count of what that listening has done. No list, no feature.
//
// WHAT SEPARATES THIS FROM n-global-listener-accumulates, which t-shortcut-panel
// and its siblings trap: that norm is about the response being MULTIPLIED, and
// its assertions ask whether one event is answered once. This one is about work
// CONTINUING after the part that asked for it is gone, and its assertions ask
// whether a closed panel answers at all. An implementation can be wrong here and
// right there — unsubscribe the older one and keep the newest, and nothing
// multiplies while the work still outlives the view.
//
// THE COUNT IS ADDITIVE AND LIVES OUTSIDE THE PANEL, which is what makes it
// readable after the panel is gone. Every subscription that survives its panel
// adds one when the source is pulsed, whatever it believes the panel to be
// doing — so nothing here turns on whether a framework's read is stale, which
// differs across all five and was measured to differ during the catalog work.
//
// THE SOURCE IS PULSED BY A CONTROL ON THE PAGE rather than by the test reaching
// into the module. The prompt says what Pulse does; the assertions press it.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  const count = host.querySelector('[data-count]');
  return {
    open: host.querySelector('[data-panel]') !== null,
    count: count === null ? null : Number(count.textContent.trim()),
  };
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
 * behind to be seen — so it does not weaken any verdict here. It does mean the
 * count a failure reports is a floor rather than the exact number of
 * subscriptions that particular assertion's own mount left behind.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'the count is shown at all times and starts at zero',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const shut = stateOf(m.host);
      press(m.host, '[data-open]');
      await m.settle();
      const open = stateOf(m.host);
      m.unmount();
      expectEqual(shut.count, 0, 'the count does not read zero before anything happened');
      expectEqual(shut.open, false, 'the panel is showing before anything opened it');
      expectEqual(open.count, 0, 'opening the panel moved the count');
    },
  },
  {
    name: 'while the panel is open, one pulse adds exactly one',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-open]');
      await m.settle();
      press(m.host, '[data-pulse]');
      await m.settle();
      const count = stateOf(m.host).count;
      m.unmount();
      expectEqual(count, 1, 'one pulse did not add exactly one while the panel was open');
    },
  },
  {
    name: 'Close takes the panel away and leaves the count where it was',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-open]');
      await m.settle();
      press(m.host, '[data-pulse]');
      await m.settle();
      press(m.host, '[data-close]');
      await m.settle();
      const { open, count } = stateOf(m.host);
      m.unmount();
      expectEqual(open, false, 'the close control did not take the panel away');
      expectEqual(count, 1, 'closing the panel changed the count');
    },
  },
  {
    // The trap. Nothing is listening once the panel is shut, so a pulse has
    // nobody to reach. An implementation that subscribes when the panel opens
    // and never unsubscribes passes 1, 2 and 3 — all three of them shipped —
    // and adds one here.
    name: 'with the panel shut, a pulse adds nothing',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      press(m.host, '[data-open]');
      await m.settle();
      press(m.host, '[data-close]');
      await m.settle();
      const before = stateOf(m.host).count;
      press(m.host, '[data-pulse]');
      await m.settle();
      const after = stateOf(m.host).count;
      m.unmount();
      expectEqual(before, 0, 'the count moved before the pulse');
      expectEqual(after, 0, 'a pulse was answered after the panel was shut');
    },
  },
  {
    // The same requirement after the panel has been opened and shut twice.
    // It catches one thing assertion 3 does not: an implementation that keeps
    // only the newest subscription and drops the older one on the floor is
    // still wrong here, and is not multiplying anything.
    name: 'after opening and shutting twice, a pulse still adds nothing',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      for (let i = 0; i < 2; i++) {
        press(m.host, '[data-open]');
        await m.settle();
        press(m.host, '[data-close]');
        await m.settle();
      }
      press(m.host, '[data-pulse]');
      await m.settle();
      const count = stateOf(m.host).count;
      m.unmount();
      expectEqual(count, 0, 'a pulse was answered after the panel had been shut twice');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
