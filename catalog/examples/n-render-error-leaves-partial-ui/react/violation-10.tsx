// VIOLATION 10 of n-render-error-leaves-partial-ui — the failure happens in an effect, where no boundary was thought necessary.
// The norm asks for two things: that the failure is contained, and that it is
// reported to the application. This one fails on: both.
//
// React 19 no longer publishes a global JSX namespace, so the type has to be
// imported wherever it is named.
import type { JSX } from 'react';
import { useEffect } from 'react';

function Boom(): JSX.Element {
  useEffect(() => { throw new Error('while producing this part'); }, []);
  return <span data-boom />;
}

export function Page({ report }: { report: (e: unknown) => void }) {
  void report;
  return (
    <div>
      <header data-header>still here</header>
      <Boom />
    </div>
  );
}

/**
 * Which half of the norm this example breaks. The test recomputes this from
 * what it observed and compares, so a wrong label here is a test failure
 * rather than a comment nobody checks.
 */
export const failsBy = "both";
