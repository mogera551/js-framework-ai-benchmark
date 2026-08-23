// VIOLATION 02 of n-render-error-leaves-partial-ui (solid) — the boundary is inside the part that fails, so it never exists.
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

/** Fails while producing itself, and the boundary it was carrying never exists
    to catch anything. */
function PartHoldingABoundary(p: { report: (e: unknown) => void }): JSX.Element {
  throw new Error('while producing this part');
  // eslint-disable-next-line no-unreachable
  return (
    <ErrorBoundary fallback={(err) => { p.report(err); return <span data-failed>unavailable</span>; }}>
      <span />
    </ErrorBoundary>
  );
}

/**
 * Which half of the norm this example breaks. The test recomputes it from what
 * it observed and compares, so a wrong label here is a test failure rather than
 * a comment nobody reads.
 */
export const failsBy = 'both';

export function Page(props: { report: (e: unknown) => void }): JSX.Element {
  return (
    <div>
      <header data-header>still here</header>
      <PartHoldingABoundary report={props.report} />
    </div>
  );
}
