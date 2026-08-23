// REFERENCE 13 of n-old-version-code-changes-meaning — a link whose address is a script.
// The same job done in a way neither version treats specially, so it reads the
// same under both.

export function Subject() {
  // The action is a handler and the address is an ordinary one, so nothing is
  // left for either version to rewrite.
  return <a data-out href="#" onClick={(e) => e.preventDefault()}>go</a>;
}

const read = (host: HTMLElement) => {
  const href = host.querySelector('[data-out]')?.getAttribute('href') ?? '';
  return href === '#' ? 'the address was kept' : 'the address was replaced';
};
export { read };

/** What this file reads under either version. */
export const stable = "the address was kept";
