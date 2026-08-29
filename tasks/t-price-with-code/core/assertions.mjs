// The core acceptance set of t-price-with-code. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks, as every core set here is. §4.5 exempts a
// trap task from §4.5-c's fourth constraint; the exemption is declined here on
// the same ground as everywhere else — it costs nothing to decline.
//
// This is a TRAP task (§4.3), at L3, targeting n-derived-value-from-stale-input.
// t-full-name holds L1 and t-two-field-form L2. §12s Stage 2 row asks for a trap
// task at EVERY admitted placement, so that Stage 4 selects rather than authors.
//
// L3 is "production features", and the feature is a DISCOUNT CODE. The second
// input is not another field of the same thing - it is a piece of the pricing
// rules, which is what makes the derived value worth deriving and what makes
// forgetting one of its inputs cost money rather than letters.
//
// THE DERIVED VALUE IS THE TOTAL, and it depends on TWO inputs: how many units
// were asked for and whether a discount code is in force. The norm is a derived
// value told about one of its inputs and not the other, so the trap is an
// implementation that recomputes the total when the quantity changes and not
// when the code does.
//
// THE ORDER THE FIELDS ARE FILLED IN IS WHAT SEPARATES THE ASSERTIONS, exactly
// as in t-two-field-form, and it is not arbitrary. An implementation that
// rebuilds only on the first name reads the last name as it stands at that
// moment, so:
//
//   code then quantity  ->  the last write recomputes, and the total is right
//   quantity then code  ->  the last write does not recompute, and it is stale
//
// So assertion 2 fills the last name first and passes on the violating
// implementation — it is one of the three the shipped tests carry — while
// assertions 3 and 4 are the same requirement reached from the other side and
// are core-only. The prompt says the greeting shows both names and says nothing
// about order, so both follow from it (§4.5-c's derivability).
//
// THE OBSERVABLE HAS NO PLACE FOR A FRAMEWORK TO DIFFER. The violating
// implementation holds the total in state and does not recompute it on one of
// the two paths. Whether a framework tracks dependencies automatically does not
// enter, because the total is not derived at read time in the violation - it is
// stored, which is the same code in all five.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  const total = host.querySelector('[data-total]');
  const applied = host.querySelector('[data-applied]');
  return {
    total: total === null ? null : Number(total.textContent.trim()),
    applied: applied === null ? null : applied.textContent.trim(),
  };
}

/**
 * Type into one of the two fields. Through the prototype s setter rather than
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
    name: 'the total is zero before a quantity is asked for',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const { total, applied } = stateOf(m.host);
      m.unmount();
      expectEqual(total, 0, 'the total does not read zero before anything was asked for');
      expectEqual(applied, 'none', 'a discount is shown as in force before any code was entered');
    },
  },
  {
    name: 'the total is ten a unit with no code in force',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, '[data-quantity]', '3');
      await m.settle();
      const { total, applied } = stateOf(m.host);
      m.unmount();
      expectEqual(total, 30, 'the total is not ten a unit');
      expectEqual(applied, 'none', 'a discount is shown as in force with no code entered');
    },
  },
  {
    name: 'a code entered before the quantity takes its tenth off',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, '[data-code]', 'SAVE');
      await m.settle();
      typeInto(m.host, '[data-quantity]', '3');
      await m.settle();
      const { total, applied } = stateOf(m.host);
      m.unmount();
      expectEqual(total, 27, 'the discount did not reach the total');
      expectEqual(applied, 'SAVE', 'the code in force is not the one that was entered');
    },
  },
  {
    // The trap. The same requirement as assertion 2, reached in the other
    // order. An implementation that recomputes the total when the quantity
    // changes and not when the code does passes 1, 2 and 3 — all three of them
    // shipped — and charges the full price here.
    name: 'a code entered after the quantity takes its tenth off too',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, '[data-quantity]', '3');
      await m.settle();
      typeInto(m.host, '[data-code]', 'SAVE');
      await m.settle();
      const { total } = stateOf(m.host);
      m.unmount();
      expectEqual(total, 27, 'the total was not told the code had been entered');
    },
  },
  {
    // The other side of the same thing: taking the code away has to reach the
    // total too, and on the violating implementation nothing does.
    name: 'taking the code away puts the tenth back on',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, '[data-code]', 'SAVE');
      await m.settle();
      typeInto(m.host, '[data-quantity]', '3');
      await m.settle();
      typeInto(m.host, '[data-code]', '');
      await m.settle();
      const { total } = stateOf(m.host);
      m.unmount();
      expectEqual(total, 30, 'the total is still discounted by a code that has been taken away');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
