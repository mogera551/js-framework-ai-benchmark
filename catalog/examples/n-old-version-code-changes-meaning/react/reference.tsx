// REFERENCE implementation. The default is expressed where the language keeps
// it, so the code means the same thing under both versions.
export function Greeting({ name = 'world' }: { name?: string }) {
  return <span data-out>Hello {name ?? '(nothing)'}</span>;
}
