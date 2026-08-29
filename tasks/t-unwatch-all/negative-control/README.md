# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five **throws away the function `subscribe` handed back**, and
nothing else is changed. A row taken off by Unwatch all goes on answering, while the page correctly says nothing is watched. That
is `n-subscription-outlives-view` exactly.

**Two watched rows still answer twice**, which is what the shipped assertions
read and what makes this task's separation from `n-global-listener-accumulates`
sharp: multiplicity is *correct* here. An assertion set built on "one pulse is
answered once" could not exist in this task at all.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-unwatch-all.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.
