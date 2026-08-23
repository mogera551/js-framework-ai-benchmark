# Version-boundary probe

`subjects.tsx` holds the candidate behaviours that were considered for
`n-old-version-code-changes-meaning`, and the two probe tests read every one of
them under each React version and print what they saw.

This is here because the examples for that norm had to be **chosen by
measurement**. Four of the first fourteen candidates read identically under
React 18 and React 19 — an object handed to an undefined custom element, an
unknown attribute given `false`, a stylesheet link without `precedence`, and
`ref` appearing in an element's props — and were replaced by candidates that
actually diverge. A changelog would not have told us which four.

The probes are not part of the suite. To run them:

    npx vitest run --config vitest.probe.config.ts        # current React
    cd _v18 && npx vitest run --config vitest.probe.config.ts   # React 18
