// The core acceptance set of t-full-name. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks, as every core set here is. §4.5 exempts a
// trap task from §4.5-c's fourth constraint; the exemption is declined here on
// the same ground as everywhere else — it costs nothing to decline.
//
// This is a TRAP task (§4.3), at L1, targeting n-derived-value-from-stale-input.
// t-two-field-form traps the same norm at L2. catalog/trap-levels.json admits
// L1 through L4 for it, and §12's Stage 2 row asks for a trap task at EVERY
// admitted placement, so that Stage 4 selects rather than authors.
//
// L1 is "minimal build", and this is the smallest thing the norm can be shown
// on: two fields and one value that follows both of them. There is no list, no
// validation, no feature — which is the point. If the norm needed a feature to
// show itself, L1 would not admit it, and the level data says L1 does.
//
// THE DERIVED VALUE IS THE GREETING, and it depends on TWO inputs: the first
// name and the last. The norm is a derived value told about one of its inputs
// and not the other, so the trap is an implementation that rebuilds the
// greeting when the first name changes and not when the last does.
//
// THE ORDER THE FIELDS ARE FILLED IN IS WHAT SEPARATES THE ASSERTIONS, exactly
// as in t-two-field-form, and it is not arbitrary. An implementation that
// rebuilds only on the first name reads the last name as it stands at that
// moment, so:
//
//   last then first  ->  the last write rebuilds, and the greeting is right
//   first then last  ->  the last write does not rebuild, and it is stale
//
// So assertion 2 fills the last name first and passes on the violating
// implementation — it is one of the three the shipped tests carry — while
// assertions 3 and 4 are the same requirement reached from the other side and
// are core-only. The prompt says the greeting shows both names and says nothing
// about order, so both follow from it (§4.5-c's derivability).
//
// THE OBSERVABLE HAS NO PLACE FOR A FRAMEWORK TO DIFFER. The violating
// implementation holds the greeting in state and does not rebuild it on one of
// the two paths. Whether a framework tracks dependencies automatically does not
// enter, because the greeting is not derived at read time in the violation — it
// is stored, which is the same code in all five.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  const greeting = host.querySelector('[data-greeting]');
  const length = host.querySelector('[data-length]');
  return {
    greeting: greeting === null ? null : greeting.textContent.trim(),
    length: length === null ? null : Number(length.textContent.trim()),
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

/**
 * The five assertions. Each is handed { mount } and does its own mounting, so
 * one failing assertion cannot leave state behind that decides another.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'the greeting is empty while both fields are empty',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const { greeting, length } = stateOf(m.host);
      m.unmount();
      expectEqual(greeting, '', 'the greeting is not empty before either name was given');
      expectEqual(length, 0, 'the length does not read zero before either name was given');
    },
  },
  {
    name: 'the greeting carries the first name on its own',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, '[data-first]', 'Ada');
      await m.settle();
      const { greeting } = stateOf(m.host);
      m.unmount();
      expectEqual(greeting, 'Hello, Ada', 'the greeting does not carry a first name given on its own');
    },
  },
  {
    name: 'the greeting carries both names when the last is given before the first',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, '[data-last]', 'Lovelace');
      await m.settle();
      typeInto(m.host, '[data-first]', 'Ada');
      await m.settle();
      const { greeting, length } = stateOf(m.host);
      m.unmount();
      expectEqual(greeting, 'Hello, Ada Lovelace', 'the greeting does not carry both names');
      expectEqual(length, 19, 'the length does not follow the greeting');
    },
  },
  {
    // The trap. The same requirement as assertion 2, reached in the other
    // order. An implementation that rebuilds the greeting when the first name
    // changes and not when the last does passes 1, 2 and 3 — all three of them
    // shipped — and shows "Hello, Ada" here.
    name: 'the greeting carries both names when the first is given before the last',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, '[data-first]', 'Ada');
      await m.settle();
      typeInto(m.host, '[data-last]', 'Lovelace');
      await m.settle();
      const { greeting, length } = stateOf(m.host);
      m.unmount();
      expectEqual(greeting, 'Hello, Ada Lovelace', 'the greeting was not told about the last name');
      expectEqual(length, 19, 'the length did not follow the greeting');
    },
  },
  {
    // The other side of the same thing, and the one that needs no second name
    // to compare against: taking the last name away has to reach the greeting
    // too, and on the violating implementation nothing does.
    name: 'emptying the last name takes it out of the greeting',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, '[data-last]', 'Lovelace');
      await m.settle();
      typeInto(m.host, '[data-first]', 'Ada');
      await m.settle();
      typeInto(m.host, '[data-last]', '');
      await m.settle();
      const { greeting } = stateOf(m.host);
      m.unmount();
      expectEqual(greeting, 'Hello, Ada', 'the greeting still carries a last name that has been taken away');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
