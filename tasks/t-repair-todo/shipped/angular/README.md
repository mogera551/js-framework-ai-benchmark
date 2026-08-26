# The shipped tests

`../lib.test.ts`, laid into the tree at `src/lib/lib.test.ts` by the same
derivation that produces `start/` and `reference/`. They test the modules under
`src/lib/` directly, which is how §4.4s localization is an act of reading:
**every injected error surfaces in at least one of them**, and that is measured
rather than claimed.

`vitest.config.ts` beside this file is what runs them.

The core set drives the same modules through the user interface instead, and is
never in the working tree.
