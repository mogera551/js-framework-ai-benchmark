# t-show-records — a trap task at L2 for n-render-error-leaves-partial-ui

Four records, two of them tagged recent, one of them holding an amount that was
never a number. Two buttons list them.

- **Level** L2. §4.1 names input validation among its standard-CRUD examples,
  and a record that cannot be read is exactly that, found while the page is
  producing the row rather than before.
- **First in this repository against this norm.** L3 and L4 are still owed.
- **The norm has two requirements** — "no boundary that **contains** the failure
  or **reports** it" — and the two held-back assertions take one each. A page
  that quietly showed three of four and said nothing has contained the failure
  and hidden it, which the norm counts as breaking one of its two rather than
  neither.
- **The boundary is a `try`/`catch`, because angular has no per-subtree
  boundary at all.** react has a class boundary, vue `onErrorCaptured`, svelte
  `<svelte:boundary>`, solid `<ErrorBoundary>`; angular's `ErrorHandler` reports
  and does not contain. The catalog's own examples give angular a different
  arrangement to work around it; a trap task cannot, because it has to be the
  same task in all five. That is in `negative-control/README.md`.
- **Five core assertions**, indices 0–2 shipped and 3–4 held back.
- **Measured in all five frameworks**: `trap_bites` 5/5, `reference_clean` 5/5.

Nothing here turns on how a framework schedules, batches, or handles an error of
its own: the throw happens in plain JavaScript inside a handler, before any
framework has been asked to do anything with it.
