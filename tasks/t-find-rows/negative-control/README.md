# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five **re-numbers what the filter kept**, and nothing else is
changed — one expression, the same expression, in all five:

    reference        kept
    negative control kept.map((b, i) => ({ ...b, id: `row-${i}` }))

Narrowing the list moves the surviving rows up, so their numbers change, so
their ids change, so every one of them is thrown away and made again. That is
`n-list-row-interaction-lost` exactly.

**Renumbering by position works here, where it did not in `t-sync-rows`, and the
difference is the reason.** A positional id is unstable exactly when the order
moves. A list that only grows at the end never moves, so `row-0, row-1, row-2`
came back unchanged and nothing was rebuilt. **Narrowing a list moves it**, so
the same mistake bites.

**What changes the list is typing**, which makes this the hardest of the four
placements for an implementation to survive. A search field changes the list on
every keystroke, so a page whose row identity is rebuilt with the list is
throwing every row away several times a second while somebody is using it.

**A tick is the interaction state a reader is least likely to notice losing.** A
note that vanishes is obvious. A box that quietly unticks itself while the
reader is looking at a narrowed list is not, and the next thing they press acts
on a selection they did not make.

**Solid keeps the row and keeps the object in one act here**, unlike
`t-sync-rows`: a filter that shows what it kept hands back the very objects it
was given, so `<For>`'s reference key survives without any reconciliation step.
The same one line is the whole difference in all five.

**Nothing is disturbed until something is typed into the search field**, which is
why shipped assertion 2 passes over every control.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-find-rows.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.
