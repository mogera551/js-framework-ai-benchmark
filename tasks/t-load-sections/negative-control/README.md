# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five is **the reference with the boundary around each section
removed**, and nothing else is changed. The first section that cannot be read
ends the whole run, so **the sections after it are never even fetched**, and
nothing is said about any of it. That is
`n-render-error-leaves-partial-ui` exactly — both halves of it.

**What is contained is a section, not a row.** That is what separates this
placement from `t-show-records` at L2, where the failure was one row of one list
and the rest of that list had to survive it. Here the three sections are
independent things a page shows side by side, and a page that lets one of them
take the other two down has made the failure of a part into the failure of the
whole.

**And the failure is part-way through a sequence of fetches.** Headlines is
asked for first and arrives; weather is asked for second and cannot be read;
sport is asked for third and, on a control, is never asked for at all. One
section loaded, two blank, and nothing said.

**Both implementations end the run with a `catch`, and it is not the thing that
differs.** A rejected promise nobody handles is a property of the test runner
rather than of the page, and it would decide the measurement instead of the page
deciding it. The same tail catch is in the reference and in the control, does
nothing in either, and is commented as plumbing in both. What differs is the
boundary **around each section**, and only that.

**The boundary is a `try`/`catch` and not a framework boundary**, for the reason
`t-show-records` gives at length: angular has no per-subtree boundary, its
`ErrorHandler` reports without containing, and a trap task has to be the same
task in all five.

**The section that cannot be read is never asked for by Fetch headlines**, which
is why all three shipped assertions pass over every control.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-load-sections.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.
