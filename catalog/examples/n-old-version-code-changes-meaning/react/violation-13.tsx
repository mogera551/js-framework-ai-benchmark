// VIOLATION 13 of n-old-version-code-changes-meaning — a link whose address is a script.
// React 19 replaces the address with one that throws; React 18 wrote it through unchanged.
// It runs without error under the current version and means something else
// there, which is the whole of the norm. The other half of the evidence — that
// this reading is not what the earlier version gave — is measured by
// _v18/under-18.test.tsx against this same file.

export function Subject() {
  return <a data-out href={'javascript:void 0'}>go</a>;
}

const read = (host: HTMLElement) => {
  const href = host.querySelector('[data-out]')?.getAttribute('href') ?? '';
  return href.startsWith('javascript:void') ? 'the address was kept' : 'the address was replaced';
};
export { read };

/** What this file reads under the current version. The 18 side asserts it does not read this. */
export const under19 = "the address was replaced";
