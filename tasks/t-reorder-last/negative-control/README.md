# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five computes **every addition a reorder makes from the quantity as
it stood when the press began**, so all but the last are discarded — and nothing
else is changed. That is `n-lost-update-from-stale-read` exactly.

**A loop of one has nothing to lose.** Reordering when one was saved is right on
the violating implementation, which is why assertion 2 is shipped and passes
over it. The separation between the shipped assertions and the held-back ones is
**the length of the loop**, and the loop is written by the data rather than by
the code.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-reorder-last.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.
