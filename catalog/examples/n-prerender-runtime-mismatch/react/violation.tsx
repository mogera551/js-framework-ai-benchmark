// VIOLATION of n-prerender-runtime-mismatch.
// The value is produced from the environment at render time, so the output made
// ahead of time and the output made live disagree - and the disagreement is
// suppressed, so it is neither reconciled nor reported.
export function Stamp({ readEnv }: { readEnv: () => string }) {
  return <span data-stamp suppressHydrationWarning>{readEnv()}</span>;
}
