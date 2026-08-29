# t-show-detail — a trap task at L2 for n-list-row-state-follows-wrong-row

A three-item to-do list, an all/active/done filter, a Done button per row, and
an Open button that unfolds a line of detail on that row alone.

- **Level** L2. §4.1 names to-do lists, toggle-complete and filters among its
  standard-CRUD examples; all three are here, and the list changes for **two
  different reasons**, which is what an index-identified list cannot survive.
- **What moves is the row's own state.** `t-drop-first` at L1 loses the contents
  of a box, held by the DOM node and never seen by the implementation. Here it
  is state the row component holds for itself. Two different things live through
  reconciliation, and the norm reaches both — which is why these are two
  placements rather than one task with different nouns.
- **Five core assertions**, indices 0–2 shipped and 3–4 held back. The held-back
  pair uses the two different ways the list changes: a filter is chosen, and an
  item is marked done and leaves the view.
- **Measured in all five frameworks**: `trap_bites` 5/5, `reference_clean` 5/5.

Angular's row takes its item through `@Input` rather than `input.required()`,
because the required signal input threw NG0950 inside `@for` under the
just-in-time compiler the core set mounts with — on a correct reference, on
every assertion. That is in `negative-control/README.md` with the rest of what
the measurement changed.
