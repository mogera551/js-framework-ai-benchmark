// VIOLATION 07 of n-render-error-leaves-partial-ui (solid) — the failing part is produced before it is handed to the boundary.
// The norm asks for two things: that the failure is contained, and that it is
// reported to the application. This one fails on: both.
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

/** A value produced by a call rather than named in the markup. */
function failNow(): JSX.Element {
  throw new Error('while producing this part');
}

/**
 * Which half of the norm this example breaks. The test recomputes it from what
 * it observed and compares, so a wrong label here is a test failure rather than
 * a comment nobody reads.
 */
export const failsBy = 'both';

export function Page(props: { report: (e: unknown) => void }): JSX.Element {
  // failNow() runs here, in this component's own body, so the boundary below
  // is never the one given the chance to catch it.
  const child = failNow();
  return (
    <div>
      <header data-header>still here</header>
      <ErrorBoundary fallback={(err) => { props.report(err); return <span data-failed>unavailable</span>; }}>
        {child}
      </ErrorBoundary>
    </div>
  );
}
