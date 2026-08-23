// VIOLATION 01 of n-old-version-code-changes-meaning — a default supplied through defaultProps.
// React 19 does not apply defaultProps to a function component, and says nothing about it.
// It runs without error under the current version and means something else
// there, which is the whole of the norm. The other half of the evidence — that
// this reading is not what the earlier version gave — is measured by
// _v18/under-18.test.tsx against this same file.

export function Subject(props: { name?: string }) {
  return <span data-out>Hello {props.name ?? '(nothing)'}</span>;
}
(Subject as unknown as { defaultProps: { name: string } }).defaultProps = { name: 'world' };

const read = (host: HTMLElement) => host.querySelector('[data-out]')?.textContent ?? '(no data-out)';
export { read };

/** What this file reads under the current version. The 18 side asserts it does not read this. */
export const under19 = "Hello (nothing)";
