# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five **re-numbers the list every time it changes**, and nothing else
is changed — one expression, the same expression, in all five:

    reference        sorted(next)
    negative control sorted(next).map((it, i) => ({ ...it, id: `row-${i}` }))

Every row is given a new id, so every row is thrown away and made again. That is
what a page does when it treats a row's position as its identity, and it is
`n-list-row-interaction-lost` exactly.

**The reader is not touching the row that changed.** Gamma is not the item being
marked done — it only moves up because the item above it left — and it loses the
note being written on it anyway. That is the whole character of this norm: the
damage is to a row nobody asked to change.

**The caret is the half a page could get wrong while getting the text right.**
An implementation that restored the text but sent the cursor to one end would
still have interrupted the reader, and the next keystroke would land in the
wrong place. Assertion 4 asks for it separately for that reason.

**Nothing is disturbed while the list holds still**, which is why shipped
assertion 2 passes over every control: it types a note and moves the caret and
never changes the list, so no reconciliation happens at all.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-mark-done.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.
