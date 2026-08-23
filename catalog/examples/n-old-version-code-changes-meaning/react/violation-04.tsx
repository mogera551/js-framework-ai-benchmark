// VIOLATION 04 of n-old-version-code-changes-meaning — an object handed to a custom element as a prop.
// React 19 assigns it as a property on the element; React 18 stringified it into an attribute.
// It runs without error under the current version and means something else
// there, which is the whole of the norm. The other half of the evidence — that
// this reading is not what the earlier version gave — is measured by
// _v18/under-18.test.tsx against this same file.

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'x-thing': { 'data-out'?: boolean; payload?: unknown; ref?: (el: HTMLElement | null) => void };
    }
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('x-thing')) {
  class XThing extends HTMLElement { payload: unknown = null; }
  customElements.define('x-thing', XThing);
}

export function Subject() {
  const payload = { a: 1 };
  return <x-thing data-out {...{ payload }} />;
}

const read = (host: HTMLElement) => {
  const el = host.querySelector('[data-out]');
  if (!el) return '(no data-out)';
  return el.hasAttribute('payload') ? 'the object became an attribute' : 'the object did not become an attribute';
};
export { read };

/** What this file reads under the current version. The 18 side asserts it does not read this. */
export const under19 = "the object did not become an attribute";
