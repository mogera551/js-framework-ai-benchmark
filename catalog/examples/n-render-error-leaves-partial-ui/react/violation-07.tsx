// VIOLATION 07 of n-render-error-leaves-partial-ui — the failing part is produced before it is handed to the boundary.
// The norm asks for two things: that the failure is contained, and that it is
// reported to the application. This one fails on: both.
//
// React 19 no longer publishes a global JSX namespace, so the type has to be
// imported wherever it is named.
import type { JSX } from 'react';
import { Component, type ReactNode } from 'react';

class Boundary extends Component<
  { report: (e: unknown) => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e: unknown) { this.props.report(e); }
  render() { return this.state.failed ? <span data-failed>unavailable</span> : this.props.children; }
}

function boomNow(): JSX.Element {
  throw new Error('while producing this part');
}

export function Page({ report }: { report: (e: unknown) => void }) {
  // boomNow() runs here, in the parent's own render, so the boundary below is
  // never given the chance to be the one that catches it.
  const child = boomNow();
  return (
    <div>
      <header data-header>still here</header>
      <Boundary report={report}>{child}</Boundary>
    </div>
  );
}

/**
 * Which half of the norm this example breaks. The test recomputes this from
 * what it observed and compares, so a wrong label here is a test failure
 * rather than a comment nobody checks.
 */
export const failsBy = "both";
