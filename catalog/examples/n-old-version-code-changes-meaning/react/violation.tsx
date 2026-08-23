// VIOLATION of n-old-version-code-changes-meaning.
// Written against React 18, where a function component's defaultProps supplied
// the missing value. Under React 19 the same code runs without any error and
// the default is silently not applied.
export function Greeting(props: { name?: string }) {
  return <span data-out>Hello {props.name ?? '(nothing)'}</span>;
}
(Greeting as unknown as { defaultProps: { name: string } }).defaultProps = { name: 'world' };
