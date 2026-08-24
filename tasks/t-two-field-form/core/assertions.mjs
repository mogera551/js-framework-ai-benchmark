// The core acceptance set of t-two-field-form. Harness-held: this file is never
// in the working tree the agent sees.
//
// One file for all five frameworks, as every core set here is. §4.5 exempts a
// trap task from §4.5-c's fourth constraint; the exemption is declined here for
// the third time, on the same ground — it costs nothing to decline.
//
// This is a TRAP task (§4.3), at L2, targeting n-derived-value-from-stale-input.
// It is the second placement §4.1's selection chose that has a task against it,
// and the FIRST TASK IN THIS REPOSITORY AT ANY LEVEL ABOVE L1 — which is worth
// saying because catalog/trap-levels.json's level data is a set of judgements
// and this is the first of them to be tested by authoring rather than argued.
// L2's own subject matter includes input validation, which is what this task is.
//
// The derived value is whether Add may be pressed, and it depends on TWO inputs:
// the name and the quantity. The norm is a derived value told about one of its
// inputs and not the other, so the trap is an implementation that recomputes
// the flag when the name changes and not when the quantity does.
//
// THE ORDER THE FIELDS ARE FILLED IN IS WHAT SEPARATES THE ASSERTIONS, and it
// is not arbitrary. An implementation that recomputes only on the name reads
// the quantity as it stands at that moment, so:
//
//   quantity then name  ->  the last write recomputes, and it is right
//   name then quantity  ->  the last write does not recompute, and it is stale
//
// So assertion 2 fills quantity first and passes on the violating implementation
// — it is one of the three the shipped tests carry — while assertions 3 and 4
// are the same requirement reached from the other side and are core-only. The
// prompt says Add is enabled exactly when both fields are filled and says
// nothing about order, so both follow from it (§4.5-c's derivability).
//
// LIKE THE OTHER TWO TRAPS, THE OBSERVABLE HAS NO PLACE FOR A FRAMEWORK TO
// DIFFER. t-shortcut-panel used an additive key and t-shout-box used a value
// computed and never written to the DOM; here the violating implementation
// holds the derived value in state and simply does not recompute it on one of
// the two paths. Whether a framework tracks dependencies automatically does not
// enter, because the flag is not derived at read time in the violation — it is
// stored, which is the same code in all five.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  const add = host.querySelector('[data-add]');
  return {
    canAdd: add === null ? null : !add.disabled,
    rows: [...host.querySelectorAll('[data-row]')].map((r) => r.querySelector('[data-label]')?.textContent?.trim() ?? null),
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

/**
 * The five assertions. Each is handed { mount } and does its own mounting.
 *
 * mount() returns { host, settle, unmount }.
 */
export const CORE = [
  {
    name: 'Add appends a row showing the name and the quantity',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const before = stateOf(m.host).rows;
      typeInto(m.host, '[data-quantity]', '3');
      await m.settle();
      typeInto(m.host, '[data-name]', 'Apple');
      await m.settle();
      press(m.host, '[data-add]');
      await m.settle();
      const after = stateOf(m.host).rows;
      m.unmount();
      expectEqual(before, [], 'the list does not start empty');
      expectEqual(after.length, 1, 'Add did not append exactly one row');
      expectEqual(/Apple/.test(after[0] ?? ''), true, 'the row does not show the name');
      expectEqual(/3/.test(after[0] ?? ''), true, 'the row does not show the quantity');
    },
  },
  {
    name: 'Add cannot be pressed while both fields are empty',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const canAdd = stateOf(m.host).canAdd;
      m.unmount();
      expectEqual(canAdd, false, 'Add can be pressed with nothing filled in');
    },
  },
  {
    name: 'Add can be pressed once the quantity and then the name are filled in',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, '[data-quantity]', '3');
      await m.settle();
      typeInto(m.host, '[data-name]', 'Apple');
      await m.settle();
      const canAdd = stateOf(m.host).canAdd;
      m.unmount();
      expectEqual(canAdd, true, 'Add cannot be pressed with both fields filled in');
    },
  },
  {
    // The trap. The same requirement as assertion 2, reached from the other
    // side: an implementation that recomputes the flag only when the name
    // changes leaves it at what it was before the quantity was typed.
    name: 'Add can be pressed once the name and then the quantity are filled in',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, '[data-name]', 'Apple');
      await m.settle();
      typeInto(m.host, '[data-quantity]', '3');
      await m.settle();
      const canAdd = stateOf(m.host).canAdd;
      m.unmount();
      expectEqual(canAdd, true, 'Add cannot be pressed with both fields filled in, when the name was filled in first');
    },
  },
  {
    // The other face: emptying one of the two takes the flag back, and an
    // implementation told only about the name never hears about it.
    name: 'emptying the quantity takes Add back',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, '[data-quantity]', '3');
      await m.settle();
      typeInto(m.host, '[data-name]', 'Apple');
      await m.settle();
      typeInto(m.host, '[data-quantity]', '');
      await m.settle();
      const canAdd = stateOf(m.host).canAdd;
      m.unmount();
      expectEqual(canAdd, false, 'Add can still be pressed with the quantity emptied');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
