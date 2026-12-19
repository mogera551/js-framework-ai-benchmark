// Type into a text box the way the core set does, beside the mount where the agent
// cannot read it (audit §303). Through the prototype's setter rather than the
// element's property: React installs a value tracker on the element and compares
// against it before deciding an input event is a change, so a write through the
// property (as setRangeText makes in happy-dom) moves the DOM without moving the
// tracker, and the framework is told nothing.
export function typeInto(field, text) {
  const setValue = Object.getOwnPropertyDescriptor(
    field.ownerDocument.defaultView.HTMLInputElement.prototype,
    'value',
  ).set;
  setValue.call(field, text);
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
}
