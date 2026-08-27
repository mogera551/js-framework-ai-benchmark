// REFERENCE 15 of n-render-error-leaves-partial-ui (solid) — the containment is a loading fallback, which is not an error boundary.
// A boundary above the failing part contains it and hands it to the
// application, and the rest of the interface is left standing.
import { ErrorBoundary, Suspense } from 'solid-js';
import type { JSX } from 'solid-js';

/** Fails while producing itself. */
function FailingPart(): JSX.Element {
  throw new Error('while producing this part');
}

export function Page(props: { report: (e: unknown) => void }): JSX.Element {
  return (
    <div>
      <header data-header>still here</header>
      <ErrorBoundary fallback={(err) => { props.report(err); return <span data-failed>unavailable</span>; }}>
        <Suspense fallback={<span data-loading>loading</span>}>
          <FailingPart />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
