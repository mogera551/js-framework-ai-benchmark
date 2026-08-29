# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five is **the reference with the `try`/`catch` removed**, and
nothing else is changed. The first record that cannot be produced ends the whole
pass: the records before it stand, the records after it never appear, the
heading has already been changed to say what is being shown, and nothing is
reported. That is `n-render-error-leaves-partial-ui` exactly — **both halves of
it**, containment and reporting, which is why the two held-back assertions take
one each.

**The boundary is a `try`/`catch` and not a framework boundary, and that is a
constraint rather than a preference.** react has a class boundary, vue has
`onErrorCaptured`, svelte has `<svelte:boundary>`, solid has `<ErrorBoundary>` —
and **angular has no per-subtree equivalent at all**. Its `ErrorHandler` reports
and does not contain. `catalog/examples/n-render-error-leaves-partial-ui` works
around that by giving angular a different arrangement entirely, one in which the
failing part appears on a pass after the first so the rest of the page is
already standing. **A trap task cannot do that**: it has to be the same task in
all five, and §4.5-c's cross-framework equivalence is declined here as
everywhere else in this pool. So the failure is raised where every framework can
contain it in the same words.

**The page is left half-updated in the literal sense.** The records are put on
the page one at a time as they are produced, so a failure part-way through
leaves the ones before it standing and the ones after it missing, under a
heading that already says what is being shown. That is not a page that failed;
it is a page that half-succeeded and says nothing about it.

**An implementation with no boundary is indistinguishable from one with a
boundary until something goes wrong.** None of the recent records can fail, so
all three shipped assertions pass over every control.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-show-records.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.
