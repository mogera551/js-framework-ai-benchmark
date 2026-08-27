# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five **identifies the rows by their position** rather than by the
row's id, and nothing else is changed:

| | reference | negative control |
|---|---|---|
| react | `key={row.id}` | `key={i}` |
| vue | `:key="row.id"` | `:key="i"` |
| svelte | `{#each rows as row, i (row.id)}` | `{#each rows as row, i (i)}` |
| solid | `<For>` | `<Index>` |
| angular | `track row.id` | `track $index` |

**The order is right on both.** It comes from the service, not from
reconciliation, so all three shipped assertions pass over every control. It is
the boxes that stay behind, and nothing shipped looks in a box after a refresh.

**A permutation is the sharpest of the three list changes this norm is trapped
with.** At L1 (`t-drop-first`) a row comes off the front and everything below
shifts by one, which could be read as an off-by-one. At L2 (`t-show-detail`) a
filter is chosen or an item leaves the view. Here the whole list is permuted by
something outside the page: with every box written in, an implementation that
holds the boxes still sends all three pieces of writing to a different wrong row
**at once**, and no shift explains it.

**There is no third kind of state here, and this task does not pretend there
is.** Two things live through reconciliation — state held by the DOM node
(`t-drop-first`: the contents of a box) and state held by the component instance
(`t-show-detail`: whether a row is open). What separates this placement is what
moves the list.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-refresh-order.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.
