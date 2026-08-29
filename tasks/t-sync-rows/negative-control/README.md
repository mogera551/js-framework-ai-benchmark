# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Four of the five **stamp each row's id with the fetch it came back on**, and
nothing else is changed:

    reference        setRows(next)
    negative control setRows(next.map((r) => ({ ...r, id: `${round}-${r.id}` })))

Every row is a new row on every sync, so every row is thrown away and made
again. That is `n-list-row-interaction-lost` exactly.

**Renumbering by position was tried first and did not bite.** That is the
mistake `t-add-to-top` and `t-mark-done` trap, and here it failed on four of the
five frameworks: this list only ever grows at the **end**, so `row-0, row-1,
row-2` come back as `row-0, row-1, row-2` on the next answer and nothing is
rebuilt. **A positional id is only unstable when the order moves.** An id that
carries the request it arrived on is unstable always — including on the answer
that had nothing new in it.

**Solid is the mirror image of the other four.** `<For>` takes no key: it
identifies a row by the object itself, and the service hands back a fresh object
on every call. So in solid **"show what the service sent" is the mistake**, and
it is the *reference* that has to do the work — keeping the row it already has
whenever the service sends the same id back. Solid's control is that
reconciliation removed, which is one thing and is where solid says identity.

**The last held-back assertion is the sharpest form this norm takes anywhere.**
The second Sync brings back exactly what the page is already showing: same rows,
same order, nothing added, nothing removed. Every control throws every row away
over a payload with no news in it. Nothing about the list is different
afterwards; only the reader is worse off.

**Nothing is disturbed until something is asked of the service**, which is why
shipped assertion 2 passes over every control.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-sync-rows.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.
