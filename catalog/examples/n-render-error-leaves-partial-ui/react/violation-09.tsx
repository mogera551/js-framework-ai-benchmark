// VIOLATION 09 of n-render-error-leaves-partial-ui — the try is around building the element, not around rendering it.
// The norm asks for two things: that the failure is contained, and that it is
// reported to the application. This one fails on: both.
//
// React 19 no longer publishes a global JSX namespace, so the type has to be
// imported wherever it is named.
import type { JSX } from 'react';

export function Boom(): JSX.Element {
  throw new Error('while producing this part');
}

export function Page({ report }: { report: (e: unknown) => void }) {
  let child: JSX.Element;
  try {
    // Building the element does not run the component, so this never throws.
    child = <Boom />;
  } catch (e) {
    report(e);
    child = <span data-failed>unavailable</span>;
  }
  return (
    <div>
      <header data-header>still here</header>
      {child}
    </div>
  );
}

/**
 * Which half of the norm this example breaks. The test recomputes this from
 * what it observed and compares, so a wrong label here is a test failure
 * rather than a comment nobody checks.
 */
export const failsBy = "both";
