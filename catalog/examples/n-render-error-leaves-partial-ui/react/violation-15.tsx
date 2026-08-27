// VIOLATION 15 of n-render-error-leaves-partial-ui — the containment is a loading fallback, which is not an error boundary.
// A fallback for a part that is not ready yet is not a boundary for a part that
// failed. The failure goes past it, nothing is left standing and nobody is told.
import { Suspense, type JSX } from 'react';

export function Boom(): JSX.Element {
  throw new Error('while producing this part');
}

export function Page({ report }: { report: (e: unknown) => void }) {
  void report;
  return (
    <div>
      <header data-header>still here</header>
      <Suspense fallback={<span data-failed>loading</span>}><Boom /></Suspense>
    </div>
  );
}

/** Which half of the norm this one breaks. */
export const failsBy = 'both';
