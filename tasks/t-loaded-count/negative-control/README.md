# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five **puts the status and the rows in two steps instead of one**,
with the status going first: the page says it is ready while the rows are still
on their way. Nothing else is changed. The note is written the moment loading
finishes — against a page that has no rows on it yet — and it says
`Loaded 0 rows` **for good**. That is `n-partial-state-observed` exactly.

**No record is needed here, and that is the point of this placement.** At L2,
`t-history-list` had to have the page keep a log of every state it had shown,
because the torn state is gone before an assertion that reads a settled page can
look at it. Here the page's own note reads the torn state and writes down what
it saw, so the damage outlives the render that caused it and a settled page is
enough.

**The rows do arrive, and they are the right rows.** That is why all three
shipped assertions pass over every control. What is wrong is only what was read
while they were not there yet.

**The second load is where it stops being an empty-list special case.** Press
Load twice on a control and the list holds six rows while the note reads
`Loaded 3 rows` — the count from the load before. The note is not merely late;
it is about a different load.

**The later write is a later TASK, not a microtask.** `queueMicrotask` is not
enough for angular, whose zoneless scheduler runs change detection on a task, so
a microtask write lands before the render and there is nothing torn to read.
That was measured in `t-history-list`, where it returned
`caught_beyond_shipped: 0` over a control that was genuinely violating.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-loaded-count.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.
