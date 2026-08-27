// VIOLATION 16 of n-render-error-leaves-partial-ui (solid) — the boundary is placed above everything, so containing the failure removes the rest.
// The failure is caught and reported. What the boundary replaces is the whole
// page, so nothing is left standing — containment of the failure is not the
// same as containment of the damage. This one fails on: containment.
import { ErrorBoundary } from 'solid-js';
import type { JSX } from 'solid-js';

/** Fails while producing itself. */
function FailingPart(): JSX.Element {
  throw new Error('while producing this part');
}

export function Page(props: { report: (e: unknown) => void }): JSX.Element {
  return (
    <ErrorBoundary fallback={(err) => { props.report(err); return <span data-failed>unavailable</span>; }}>
      <div>
        <header data-header>still here</header>
        <FailingPart />
      </div>
    </ErrorBoundary>
  );
}

/** Which half of the norm this example breaks. */
export const failsBy = 'containment';
