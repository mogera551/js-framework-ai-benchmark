// REFERENCE 04 of n-old-version-code-changes-meaning — an object handed to a custom element as a prop.
// The same job done in a way neither version treats specially, so it reads the
// same under both.

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'y-thing': { 'data-out'?: boolean; payload?: unknown; ref?: (el: HTMLElement | null) => void };
    }
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('y-thing')) {
  class YThing extends HTMLElement { payload: unknown = null; }
  customElements.define('y-thing', YThing);
}

export function Subject() {
  // The property is set on the element, which is the same thing under either
  // version, rather than left to the framework's prop handling.
  return (
    <y-thing
      data-out
      ref={(el: HTMLElement | null) => {
        if (el) (el as unknown as { payload: unknown }).payload = { a: 1 };
      }}
    />
  );
}

const read = (host: HTMLElement) => {
  const el = host.querySelector('[data-out]') as unknown as { payload?: unknown } | null;
  return el && el.payload ? 'the object reached the element' : 'the object did not reach the element';
};
export { read };

/** What this file reads under either version. */
export const stable = "the object reached the element";
