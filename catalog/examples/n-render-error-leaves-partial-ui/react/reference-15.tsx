// REFERENCE 15 of n-render-error-leaves-partial-ui — the containment is a loading fallback, which is not an error boundary.
// A boundary above the failing part contains it and hands it to the
// application, and the rest of the interface is left standing.
import { Component, Suspense, type JSX, type ReactNode } from 'react';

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
    <div>
      <header data-header>still here</header>
      <Boundary report={report}>
        <Suspense fallback={<span data-loading>loading</span>}><Boom /></Suspense>
      </Boundary>
    </div>
  );
}
