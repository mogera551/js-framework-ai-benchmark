# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five **identifies the rows by their position** rather than by the
item's id, and nothing else is changed:

| | reference | negative control |
|---|---|---|
| react | `key={item.id}` | `key={i}` |
| vue | `:key="item.id"` | `:key="i"` |
| svelte | `{#each shown as item, i (item.id)}` | `{#each shown as item, i (i)}` |
| solid | `<For>` | `<Index>` |
| angular | `track item.id` | `track $index` |

**What follows the wrong row here is the row's own state, not the DOM node's.**
At L1, `t-drop-first`, it was the contents of a box — held by the element and
never seen by the implementation. Here it is a piece of state the row component
holds for itself: whether it is open. It moves for the same reason. Told the row
at that position is the same row it was, the framework keeps the component
instance and hands it a different item. Two different things live through
reconciliation, and the norm reaches both.

**The list is right on both.** Which items a filter shows is decided by the
page, not by reconciliation, so all three shipped assertions pass over every
control. Nothing shipped looks at what is open after the list has changed.

**Two different things change the list**, and the two held-back assertions use
one each: choosing a filter, and marking an item done so it leaves the view.

**Angular's row takes its item through `@Input` rather than
`input.required()`.** That is measured, not stylistic: under the just-in-time
compiler the core set mounts with, a required signal input inside `@for` threw
NG0950 — "Input is required but no value is available yet" — on all five
assertions over a correct reference. The decorator form binds before the
template runs.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-show-detail.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.
