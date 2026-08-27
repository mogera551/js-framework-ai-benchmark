# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five holds the greeting **in state** and rebuilds it when the first
name changes and **not** when the last does — and nothing else is changed. That
is `n-derived-value-from-stale-input` exactly: a derived value told about one of
its inputs and not the other.

**The order the fields are filled in is what the shipped tests cannot see.** An
implementation that rebuilds only on the first name reads the last name as it
stands at that moment, so filling the last name and then the first gives the
right greeting and filling the first and then the last gives a stale one. Three
assertions take the first order and ship; two take the second and do not.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-full-name.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.
