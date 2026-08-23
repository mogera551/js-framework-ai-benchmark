// REFERENCE 10 of n-old-version-code-changes-meaning — a style element asking to be placed by precedence.
// The same job done in a way neither version treats specially, so it reads the
// same under both.

export function Subject() {
  // No request to be placed elsewhere, so it stays where it was written.
  return (
    <div data-out>
      <style>{'.p{color:red}'}</style>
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
