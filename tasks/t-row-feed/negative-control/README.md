# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five **throws away the function `subscribe` handed back**, and
nothing else is changed. The subscription outlives the detail area it was made for.
That is `n-subscription-outlives-view` exactly.

**Every visible test still passes.** The count follows a pulse while the detail area is
open, Close still takes the detail area away, the count still starts at zero. What
breaks is only what a pulse does once the detail area is shut — and none of the three
shipped assertions pulses then.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-row-feed.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.
