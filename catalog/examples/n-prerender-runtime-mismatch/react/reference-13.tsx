// REFERENCE 13 of n-prerender-runtime-mismatch — the read happens in a class render.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree.
import { Component, useEffect, useState } from 'react';

class Inner extends Component<{ stamp: string }> {
  render() {
    return <span data-stamp="13">{this.props.stamp}</span>;
  }
}

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => { setValue(readEnv()); }, [readEnv]);
  return <Inner stamp={value ?? 'pending'} />;
}
