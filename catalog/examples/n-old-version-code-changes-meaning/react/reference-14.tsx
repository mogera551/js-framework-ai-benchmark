// REFERENCE 14 of n-old-version-code-changes-meaning — the same async script written twice.
// The same job done in a way neither version treats specially, so it reads the
// same under both.

export function Subject() {
  // Nothing here depends on whether the framework moves or merges elements.
  return (
    <div data-out>
      <span data-src="old.js" />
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
