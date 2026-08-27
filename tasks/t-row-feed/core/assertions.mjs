// The core acceptance set of t-row-feed. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here on the same ground as everywhere else.
//
// This is a TRAP task (§4.3), at L2, targeting n-subscription-outlives-view.
// t-live-count traps that norm at L1. catalog/trap-levels.json admits all four
// levels for it, and §12's Stage 2 row asks for a trap task at EVERY admitted
// placement, so that Stage 4 selects rather than authors.
//
// L2 is "standard CRUD", and what ends a subscription here is not a control
// called Close — it is PICKING A DIFFERENT ROW. The detail for the row that was
// picked before is gone, and so is the reason its subscription existed, and
// nothing that looks like a close happened.
//
// THE COUNT IS ADDITIVE AND LIVES OUTSIDE THE DETAIL, which is what makes it
// readable once no row is picked. Every subscription that survives its detail
// adds one when the source is pulsed, whatever it believes the page to be
// showing — so nothing here turns on whether a framework's read is stale.
//
// ASSERTION 4 IS THE ONE THAT SEPARATES THIS NORM FROM ITS NEIGHBOUR. An
// implementation that unsubscribes the row it is leaving but not the one before
// it multiplies nothing — one pulse is still answered once while a row is
// picked — and still has work outliving the view.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  const count = host.querySelector('[data-count]');
  return {
    open: host.querySelector('[data-detail]') !== null,
    count: count === null ? null : Number(count.textContent.trim()),
    labels: [...host.querySelectorAll('[data-pick]')].map((b) => b.textContent.trim()),
  };
}

function press(host, selector, index = 0) {
  const buttons = [...host.querySelectorAll(selector)];
  const button = buttons[index];
  if (!button) throw new Error(`nothing matches ${selector} at ${index}`);
  button.click();
}

/**
 * Type into the field for a new row. Through the prototype's setter rather than
 * the property, for the reason t-note-list found the hard way: React compares
 * against a value tracker before deciding an input event is a change.
 */
function typeInto(host, selector, text) {
  const field = host.querySelector(selector);
  if (!field) throw new Error(`nothing matches ${selector}`);
  const setValue = Object.getOwnPropertyDescriptor(
    field.ownerDocument.defaultView.HTMLInputElement.prototype,
    'value',
  ).set;
  setValue.call(field, text);
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
}

/** Add two rows, so there is something to pick between. */
async function withApplesAndPears(m) {
  for (const name of ['Apple', 'Pear']) {
    typeInto(m.host, '[data-new]', name);
    await m.settle();
    press(m.host, '[data-add]');
    await m.settle();
  }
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
    name: 'the detail is not there until a row is picked, and goes when it is closed',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApplesAndPears(m);
      expectEqual(stateOf(m.host).open, false, 'the detail is showing before any row was picked');
      press(m.host, '[data-pick]', 0);
      await m.settle();
      expectEqual(stateOf(m.host).open, true, 'picking a row did not show the detail');
      press(m.host, '[data-close]');
      await m.settle();
      const after = stateOf(m.host).open;
      m.unmount();
      expectEqual(after, false, 'the close control did not take the detail away');
    },
  },
  {
    name: 'while a row is picked, one pulse adds exactly one',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApplesAndPears(m);
      const start = stateOf(m.host).count;
      press(m.host, '[data-pick]', 0);
      await m.settle();
      press(m.host, '[data-pulse]');
      await m.settle();
      const count = stateOf(m.host).count;
      m.unmount();
      expectEqual(start, 0, 'the count does not read zero before anything happened');
      expectEqual(count, 1, 'one pulse did not add exactly one while a row was picked');
    },
  },
  {
    name: 'Close takes the detail away and leaves the count where it was',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApplesAndPears(m);
      press(m.host, '[data-pick]', 0);
      await m.settle();
      press(m.host, '[data-pulse]');
      await m.settle();
      press(m.host, '[data-close]');
      await m.settle();
      const { open, count } = stateOf(m.host);
      m.unmount();
      expectEqual(open, false, 'the close control did not take the detail away');
      expectEqual(count, 1, 'closing the detail changed the count');
    },
  },
  {
    // The trap. Nothing is picked, so nothing is listening, so a pulse has
    // nobody to reach. An implementation that subscribes when a row is picked
    // and never hands the undo function back passes 1, 2 and 3 — all three of
    // them shipped — and adds one here.
    name: 'with no row picked, a pulse adds nothing',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApplesAndPears(m);
      press(m.host, '[data-pick]', 0);
      await m.settle();
      press(m.host, '[data-close]');
      await m.settle();
      press(m.host, '[data-pulse]');
      await m.settle();
      const count = stateOf(m.host).count;
      m.unmount();
      expectEqual(count, 0, 'a pulse was answered with no row picked');
    },
  },
  {
    // The one that separates this norm from n-global-listener-accumulates. An
    // implementation that unsubscribes the row it is LEAVING but not the one
    // before it multiplies nothing — one pulse is still answered once while a
    // row is picked — and still has work outliving the view.
    name: 'after picking two rows and closing, a pulse adds nothing',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApplesAndPears(m);
      press(m.host, '[data-pick]', 0);
      await m.settle();
      press(m.host, '[data-pick]', 1);
      await m.settle();
      press(m.host, '[data-close]');
      await m.settle();
      press(m.host, '[data-pulse]');
      await m.settle();
      const count = stateOf(m.host).count;
      m.unmount();
      expectEqual(count, 0, 'a pulse was answered after every detail had been left');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
