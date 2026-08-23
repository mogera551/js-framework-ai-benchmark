// VIOLATION 03 of n-render-error-leaves-partial-ui — the boundary is a function component with a try around its children.
// The norm asks for two things: that the failure is contained, and that it is
// reported to the application. This one fails on: both.
//
// React 19 no longer publishes a global JSX namespace, so the type has to be
// imported wherever it is named.
import type { JSX } from 'react';
import { type ReactNode } from 'react';

export function Boom(): JSX.Element {
  throw new Error('while producing this part');
}

// A function component cannot be an error boundary. The children are not
// produced inside this try — they are produced later, by React.
function Boundary({ report, children }: { report: (e: unknown) => void; children: ReactNode }) {
  try {
    return <>{children}</>;
  } catch (e) {
    report(e);
    return <span data-failed>unavailable</span>;
  }
}

export function Page({ report }: { report: (e: unknown) => void }) {
  return (
    <div>
      <header data-header>still here</header>
      <Boundary report={report}><Boom /></Boundary>
    </div>
  );
}

/**
 * Which half of the norm this example breaks. The test recomputes this from
 * what it observed and compares, so a wrong label here is a test failure
 * rather than a comment nobody checks.
 */
export const failsBy = "both";
