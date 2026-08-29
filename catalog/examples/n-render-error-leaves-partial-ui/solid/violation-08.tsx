// VIOLATION 08 of n-render-error-leaves-partial-ui (solid) — the boundary's own fallback fails while it is handling.
// The norm asks for two things: that the failure is contained, and that it is
// reported to the application. This one fails on: reporting.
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

/**
 * Which half of the norm this example breaks. The test recomputes it from what
 * it observed and compares, so a wrong label here is a test failure rather than
 * a comment nobody reads.
 */
export const failsBy = 'reporting';

export function Page(props: { report: (e: unknown) => void }): JSX.Element {
  const describe = (e: unknown) => (e as { detail: { summary: string } }).detail.summary;
  return (
    <div>
      <header data-header>still here</header>
      <ErrorBoundary fallback={(err) => { describe(err); props.report(err); return <span data-failed>unavailable</span>; }}>
        <FailingPart />
      </ErrorBoundary>
    </div>
  );
}
