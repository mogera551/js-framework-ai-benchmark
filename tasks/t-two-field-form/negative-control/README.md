# The negative control — not a deliverable

Each of the five is the reference implementation with the derived flag moved
into state and set on the name path only, **and nothing else changed**. That is
`n-derived-value-from-stale-input` exactly: a value that depends on two inputs
and is told about one of them.

It is here because a trap nothing fails is not a trap, and this repository has
repeatedly found an instrument returning a plausible green over an
implementation that had been told nothing.

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-two-field-form.json

The results are in `tools/trap-results/`. What they say is in the task README.

Do not use these as reference implementations. They are the thing the task is
built to catch.
