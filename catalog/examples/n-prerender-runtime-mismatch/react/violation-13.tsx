// VIOLATION 13 of n-prerender-runtime-mismatch — the read happens in a class render.
// The output made ahead of time and the output made live differ, and
// suppressHydrationWarning means the difference is neither reconciled nor
// reported: the page keeps showing what was made ahead of time.
import { Component } from 'react';

class Inner extends Component<{ readEnv: () => string }> {
  render() {
    const { readEnv } = this.props;
    return <span data-stamp="13" suppressHydrationWarning>{readEnv()}</span>;
  }
}

export function Stamp({ readEnv }: { readEnv: () => string }) {
  return <Inner readEnv={readEnv} />;
}
