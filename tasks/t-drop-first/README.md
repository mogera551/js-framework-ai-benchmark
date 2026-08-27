# t-drop-first — a trap task at L1 for n-list-row-state-follows-wrong-row

Three words, a box beside each, and a button that takes the first word off.

- **Level** L1. §4.1 names list rendering and input echo among its minimal-build
  examples; this is both and nothing else.
- **First in this repository against this norm.** L2, L3 and L4 are still owed.
- **What moves is not the page's state.** The box's contents live in the DOM
  node, not in the implementation, so an implementation that never mishandles a
  value of its own still loses them. That is what makes this norm silent: there
  is nothing in the code that looks wrong.
- **Five core assertions**, indices 0–2 shipped and 3–4 held back. The two held
  back catch it twice: once with a single box written in, and once with every
  box written in, where the whole column shifts by one and no result can be a
  coincidence of empty strings.
- **Measured in all five frameworks**: `trap_bites` 5/5, `reference_clean` 5/5.

Nothing here turns on how a framework schedules its work. `key={i}`, `:key="i"`,
`(i)`, `<Index>` and `track $index` are one instruction said five ways, and all
five obey it.
