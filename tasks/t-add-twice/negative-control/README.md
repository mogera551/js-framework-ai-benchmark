# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five computes **both of the pair control's increments from the
quantity as it stood when the press began**, so the second discards the first —
and nothing else is changed. That is `n-lost-update-from-stale-read` exactly.

**The by-one control still works, however many times it is pressed.** Each press
is its own event and its own read. That is why all three shipped assertions pass
over an implementation whose pair control adds one.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-add-twice.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.
