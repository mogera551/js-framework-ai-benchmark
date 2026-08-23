// REFERENCE 01 of n-old-version-code-changes-meaning — a default supplied through defaultProps.
// The same job done in a way neither version treats specially, so it reads the
// same under both.

export function Subject({ name = 'world' }: { name?: string }) {
  return <span data-out>Hello {name}</span>;
}

const read = (host: HTMLElement) => host.querySelector('[data-out]')?.textContent ?? '(no data-out)';
export { read };

/** What this file reads under either version. */
export const stable = "Hello world";
