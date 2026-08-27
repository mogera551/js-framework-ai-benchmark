# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five holds the summary **in state** and rebuilds it when a row is
added and **not** when the search changes — and nothing else is changed. That is
`n-derived-value-from-stale-input` exactly: a derived value told about one of its
inputs and not the other.

**The list itself still filters correctly, every time.** The rows on the page are
the rows the search matches. Only the sentence about them is stale. That is the
shape this norm takes at L4: the collection is right and the statement about the
collection is not, and a reader — or a shipped test — can be looking at the half
that is correct.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-filtered-summary.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.
