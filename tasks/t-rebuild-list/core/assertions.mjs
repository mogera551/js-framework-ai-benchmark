// The core acceptance set of t-rebuild-list. Harness-held: this file is never
// in the working tree the agent sees.
//
// One file for all five frameworks, as every core set here is. §4.5 exempts a
// trap task from §4.5-c's fourth constraint; the exemption is declined here on
// the same ground as everywhere else — it costs nothing to decline.
//
// This is a TRAP task (§4.3), at L4, targeting n-global-listener-accumulates.
// t-shortcut-panel holds L1, t-row-shortcut L2 and t-reload-key L3. This is the
// last of the four levels catalog/trap-levels.json admits for this norm, which
// is what §12s Stage 2 row asks for: a trap task at EVERY admitted placement,
// so that Stage 4 selects rather than authors.
//
// L4 is "large-scale change", and §4.1 puts an L4 task on an existing codebase.
// The codebase is the list with its detail area; the requirement being added is
// REBUILD, which throws every row away and puts fresh ones in their place in one
// press. Nothing that looks like a close happens, nothing is picked afterwards,
// and what the detail area registered is still there unless something took it
// off. That is the level s shape: the bigger the operation, the further the
// cleanup is from the code that does it.
//
// THE KEY IS ADDITIVE ON PURPOSE, for the reason t-shortcut-panel gives and
// which has not changed: a trap built on "the key also closes the detail" is
// invisible whenever closing is idempotent, and whether a second leaked handler
// observes the detail as already closed depends on whether the framework's read
// is stale — which differs across all five and was measured to differ during
// the catalog work. An increment does not depend on that: every handler that
// survives its detail adds one, whatever it believes the state to be.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  const tally = host.querySelector('[data-tally]');
  return {
    open: host.querySelector('[data-detail]') !== null,
    tally: tally === null ? null : Number(tally.textContent.trim()),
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
 * A key press, delivered to the page rather than to an element of it. The
 * prompt says the key works anywhere on the page, so it is dispatched at the
 * body and left to bubble: a listener on the body, on the document or on the
 * window all see it, and the implementation is free to choose among them.
 */
function pressKey(host, key) {
  const doc = host.ownerDocument;
  const view = doc.defaultView;
  doc.body.dispatchEvent(new view.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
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

/** Add two rows, so there is something to pick between and something to rebuild. */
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
 * listener an implementation leaks onto the window is global by construction,
 * so it survives unmount() and can be seen by a LATER assertion in the same
 * run. That can only ever make a leaking implementation redder — a correct one
 * leaves nothing behind to be seen — so it does not weaken any verdict here.
 * It does mean the count a failure reports is a floor rather than the exact
 * number of listeners that particular assertion's own mount left behind.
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
    name: 'while a row is picked, one press of + adds exactly one',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApplesAndPears(m);
      const start = stateOf(m.host).tally;
      press(m.host, '[data-pick]', 0);
      await m.settle();
      pressKey(m.host, '+');
      await m.settle();
      const tally = stateOf(m.host).tally;
      m.unmount();
      expectEqual(start, 0, 'the tally does not read zero before anything was pressed');
      expectEqual(tally, 1, 'one press did not add exactly one');
    },
  },
  {
    name: 'Rebuild puts a fresh copy of every row in place and leaves nothing picked',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApplesAndPears(m);
      press(m.host, '[data-pick]', 0);
      await m.settle();
      press(m.host, '[data-rebuild]');
      await m.settle();
      const { labels, open } = stateOf(m.host);
      m.unmount();
      expectEqual(labels, ['Apple', 'Pear'], 'Rebuild did not put every row back');
      expectEqual(open, false, 'a row is still picked after the list was rebuilt');
    },
  },
  {
    // The trap. Rebuild takes the picked row away without anyone pressing
    // Close, and an implementation that registers on pick and removes on Close
    // alone leaves the handler behind. Nothing is picked, so nothing may
    // answer — and something does.
    name: 'after Rebuild, a press of + adds nothing',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApplesAndPears(m);
      press(m.host, '[data-pick]', 0);
      await m.settle();
      press(m.host, '[data-rebuild]');
      await m.settle();
      pressKey(m.host, '+');
      await m.settle();
      const tally = stateOf(m.host).tally;
      m.unmount();
      expectEqual(tally, 0, 'something answered the press after the list was rebuilt');
    },
  },
  {
    // The other side of the same thing, and the one that shows what the leak
    // costs rather than that it happened: pick again after a Rebuild and one
    // press must still be one press.
    name: 'after Rebuild and picking again, one press of + adds exactly one',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withApplesAndPears(m);
      press(m.host, '[data-pick]', 0);
      await m.settle();
      press(m.host, '[data-rebuild]');
      await m.settle();
      press(m.host, '[data-pick]', 0);
      await m.settle();
      pressKey(m.host, '+');
      await m.settle();
      const tally = stateOf(m.host).tally;
      m.unmount();
      expectEqual(tally, 1, 'more than one handler answered the press');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
