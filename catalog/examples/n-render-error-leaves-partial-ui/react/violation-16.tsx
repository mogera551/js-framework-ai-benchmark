// VIOLATION 16 of n-render-error-leaves-partial-ui — the boundary is placed above everything, so containing the failure removes the rest.
// The failure is caught and reported. What the boundary replaces is the whole
// page, so nothing is left standing — containment of the failure is not the
// same as containment of the damage.
import { Component, type JSX, type ReactNode } from 'react';

export function Boom(): JSX.Element {
  throw new Error('while producing this part');
}

class Boundary extends Component<
  { report: (e: unknown) => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e: unknown) { this.props.report(e); }
  render() { return this.state.failed ? <span data-failed>unavailable</span> : this.props.children; }
}

export function Page({ report }: { report: (e: unknown) => void }) {
  return (
    <Boundary report={report}>
      <div>
        <header data-header>still here</header>
        <Boom />
      </div>
    </Boundary>
  );
}

/** Which half of the norm this one breaks. */
export const failsBy = 'containment';
