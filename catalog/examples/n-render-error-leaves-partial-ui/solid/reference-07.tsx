// REFERENCE 07 of n-render-error-leaves-partial-ui (solid).
// A boundary above the failing part contains it and hands it to the
// application, and the rest of the interface is left standing.
import { createEffect, createMemo, onError, ErrorBoundary, Show } from 'solid-js';
import type { JSX } from 'solid-js';

/** Fails while producing itself. */
function FailingPart(): JSX.Element {
  throw new Error('while producing this part');
}

/** A second failing part, outside whatever contains the first. */
function AlsoFailingPart(): JSX.Element {
  throw new Error('while producing the other part');
}

/** Fails after it is on the screen rather than while producing itself. */
function FailingInEffect(): JSX.Element {
  createEffect(() => { throw new Error('while producing this part'); });
  return <span data-boom />;
}

/** Fails inside a memo the markup reads. */
function FailingInMemo(): JSX.Element {
  const label = createMemo((): string => { throw new Error('while producing this part'); });
  return <span data-boom>{label()}</span>;
}

export function Page(props: { report: (e: unknown) => void }): JSX.Element {
  return (
    <div>
      <header data-header>still here</header>
      <ErrorBoundary fallback={(err) => { props.report(err); return <span data-failed>unavailable</span>; }}>
        <FailingPart />
      </ErrorBoundary>
    </div>
  );
}
