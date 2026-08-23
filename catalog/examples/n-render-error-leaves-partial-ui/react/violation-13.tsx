// VIOLATION 13 of n-render-error-leaves-partial-ui — the boundary contains the failure and reports it to the console.
// The norm asks for two things: that the failure is contained, and that it is
// reported to the application. This one fails on: reporting.
//
// React 19 no longer publishes a global JSX namespace, so the type has to be
// imported wherever it is named.
import type { JSX } from 'react';
import { Component, type ReactNode } from 'react';

export function Boom(): JSX.Element {
  throw new Error('while producing this part');
}

class Boundary extends Component<
  { report: (e: unknown) => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e: unknown) {
    // Written down where no part of the application can act on it.
    console.error('boundary caught', e);
  }
  render() { return this.state.failed ? <span data-failed>unavailable</span> : this.props.children; }
}

export function Page({ report }: { report: (e: unknown) => void }) {
  return (
    <div>
      <header data-header>still here</header>
      <Boundary report={report}><Boom /></Boundary>
    </div>
  );
}

/**
 * Which half of the norm this example breaks. The test recomputes this from
 * what it observed and compares, so a wrong label here is a test failure
 * rather than a comment nobody checks.
 */
export const failsBy = "reporting";
