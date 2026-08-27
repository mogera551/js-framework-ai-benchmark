# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five is the reference with **the cleanup taken off the effect that
loads a tab's contents**, and nothing else changed. An answer for a tab that is
no longer open is written into the panel anyway. That is
`n-late-response-writes-to-gone-view` exactly.

**Every visible test still passes.** The contents arrive, the panel says ready,
Close empties it. What breaks is only what happens when the panel the answer was
for is not there any more — and the only way to reach that is to open the slow
tab and then do something else, which none of the three shipped assertions does.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-open-tab.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.
