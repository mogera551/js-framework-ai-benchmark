// VIOLATION 15 of n-render-error-leaves-partial-ui (solid) — the containment is a loading fallback, which is not an error boundary.
// A fallback for a part that is not ready yet is not a boundary for a part that
// failed. The norm asks for two things: that the failure is contained, and that
// it is reported to the application. This one fails on: both.
import { Suspense } from 'solid-js';
import type { JSX } from 'solid-js';

/** Fails while producing itself. */
function FailingPart(): JSX.Element {
  throw new Error('while producing this part');
}

export function Page(props: { report: (e: unknown) => void }): JSX.Element {
  void props;
  return (
    <div>
      <header data-header>still here</header>
      <Suspense fallback={<span data-failed>loading</span>}>
        <FailingPart />
      </Suspense>
    </div>
  );
}

/** Which half of the norm this example breaks. */
export const failsBy = 'both';
