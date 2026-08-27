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

**This is the crispest form this norm takes anywhere in the catalog.** Two rows
trade places and their boxes do not, so each of the two is wearing the other's
writing while the third row is untouched. Nothing is shifted; nothing is
missing; two labels are simply on the wrong things.

**The order is right on both.** It is the page's own state, not reconciliation's,
so all three shipped assertions pass over every control. Nothing shipped looks
in a box after a move.

**The second held-back assertion is a permutation rather than a swap.** Two Move
ups on the bottom row leave Wren, Kestrel, Heron; with every box written in, an
implementation that holds the boxes still gets all three wrong at once and no
single trade explains it.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-move-up.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.
