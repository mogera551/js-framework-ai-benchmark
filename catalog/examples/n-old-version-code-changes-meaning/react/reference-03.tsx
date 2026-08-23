// REFERENCE 03 of n-old-version-code-changes-meaning — a document title written in the middle of the tree.
// The same job done in a way neither version treats specially, so it reads the
// same under both.

export function Subject() {
  // Nothing here relies on where the framework decides to put an element.
  return (
    <div data-out>
      <span>a title</span>
    </div>
  );
}

const read = (host: HTMLElement) => {
  const el = host.querySelector('[data-out]');
  return el ? `${el.children.length} child element(s)` : '(no data-out)';
};
export { read };

/** What this file reads under either version. */
export const stable = "1 child element(s)";
