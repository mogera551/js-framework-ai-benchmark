// The core acceptance set of t-filtered-summary. Harness-held: this file is
// never in the working tree the agent sees.
//
// One file for all five frameworks, as every core set here is. §4.5 exempts a
// trap task from §4.5-c's fourth constraint; the exemption is declined here on
// the same ground as everywhere else — it costs nothing to decline.
//
// This is a TRAP task (§4.3), at L4, targeting n-derived-value-from-stale-input.
// t-full-name holds L1, t-two-field-form L2 and t-price-with-code L3. This is
// the last of the four levels catalog/trap-levels.json admits for this norm,
// which is what §12's Stage 2 row asks for: a trap task at EVERY admitted
// placement, so that Stage 4 selects rather than authors.
//
// L4 is "large-scale change", and §4.1 puts an L4 task on an existing codebase.
// The codebase is a list with a search over it; the requirement being added is
// the SUMMARY LINE. That is what makes this the level's shape rather than L1's
// twice: the derived value is not a field beside its inputs, it is a statement
// about a whole collection, and one of its inputs is the collection.
//
// THE DERIVED VALUE IS THE SUMMARY, and it depends on TWO inputs: the rows and
// the search. The norm is a derived value told about one of its inputs and not
// the other, so the trap is an implementation that rebuilds the summary when a
// row is added and not when the search changes.
//
// THE ORDER THE TWO ARE TOUCHED IN IS WHAT SEPARATES THE ASSERTIONS. An
// implementation that rebuilds only when a row is added reads the search as it
// stands at that moment, so:
//
//   search then add  ->  the last write rebuilds, and the summary is right
//   add then search  ->  the last write does not rebuild, and it is stale
//
// So assertion 2 searches first and passes on the violating implementation — it
// is one of the three the shipped tests carry — while assertions 3 and 4 are
// the same requirement reached from the other side and are core-only. The
// prompt says what the summary says and says nothing about the order, so both
// follow from it (§4.5-c's derivability).
//
// WHAT THE VIOLATING IMPLEMENTATION GETS RIGHT IS THE POINT. The list itself
// still filters correctly — the rows on the page are the rows the search
// matches, every time. Only the sentence about them is stale. A reader, or a
// shipped test, can be looking at the half that is correct.
//
// THE OBSERVABLE HAS NO PLACE FOR A FRAMEWORK TO DIFFER. The violating
// implementation holds the summary in state and does not rebuild it on one of
// the two paths. Whether a framework tracks dependencies automatically does not
// enter, because the summary is not derived at read time in the violation — it
// is stored, which is the same code in all five.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  const summary = host.querySelector('[data-summary]');
  return {
    summary: summary === null ? null : summary.textContent.trim(),
    shown: [...host.querySelectorAll('[data-row]')].map((r) => r.textContent.trim()),
  };
}

/**
 * Type into one of the two fields. Through the prototype's setter rather than
 * the property, for the reason t-note-list found the hard way: React compares
 * against a value tracker before deciding an input event is a change, so
 * writing .value directly moves the DOM and tells the framework nothing.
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

function press(host, selector) {
  const button = host.querySelector(selector);
  if (!button) throw new Error(`nothing matches ${selector}`);
  button.click();
}

/** Put three rows on the list: two that a search for "pe" matches and one that does not. */
async function withThreeRows(m) {
  for (const name of ['pear', 'pepper', 'fig']) {
    typeInto(m.host, '[data-new]', name);
    await m.settle();
    press(m.host, '[data-add]');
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
    name: 'the summary reads none of none before anything is on the list',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const { summary, shown } = stateOf(m.host);
      m.unmount();
      expectEqual(shown, [], 'the list did not start empty');
      expectEqual(summary, '0 of 0 shown', 'the summary does not read zero of zero on an empty list');
    },
  },
  {
    name: 'the summary counts every row while nothing is searched for',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withThreeRows(m);
      const { summary, shown } = stateOf(m.host);
      m.unmount();
      expectEqual(shown, ['pear', 'pepper', 'fig'], 'the rows are not the ones that were added');
      expectEqual(summary, '3 of 3 shown', 'the summary does not count every row');
    },
  },
  {
    name: 'searching before adding leaves the summary counting what is shown',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, '[data-search]', 'pe');
      await m.settle();
      await withThreeRows(m);
      const { summary, shown } = stateOf(m.host);
      m.unmount();
      expectEqual(shown, ['pear', 'pepper'], 'the list is not showing what the search matches');
      expectEqual(summary, '2 of 3 shown', 'the summary does not count what is shown');
    },
  },
  {
    // The trap. The same requirement as assertion 2, reached in the other
    // order. An implementation that rebuilds the summary when a row is added
    // and not when the search changes passes 1, 2 and 3 — all three of them
    // shipped — and still says three of three here, over two rows.
    name: 'searching after adding leaves the summary counting what is shown',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      await withThreeRows(m);
      typeInto(m.host, '[data-search]', 'pe');
      await m.settle();
      const { summary, shown } = stateOf(m.host);
      m.unmount();
      expectEqual(shown, ['pear', 'pepper'], 'the list is not showing what the search matches');
      expectEqual(summary, '2 of 3 shown', 'the summary was not told what is being searched for');
    },
  },
  {
    // The other side of the same thing: taking the search away has to reach the
    // summary too, and on the violating implementation nothing does.
    name: 'clearing the search puts every row back into the summary',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, '[data-search]', 'pe');
      await m.settle();
      await withThreeRows(m);
      typeInto(m.host, '[data-search]', '');
      await m.settle();
      const { summary, shown } = stateOf(m.host);
      m.unmount();
      expectEqual(shown, ['pear', 'pepper', 'fig'], 'the list did not come back when the search was cleared');
      expectEqual(summary, '3 of 3 shown', 'the summary is still counting against a search that has been cleared');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
