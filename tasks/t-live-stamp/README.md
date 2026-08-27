# t-live-stamp — a trap task at L4 for n-prerender-runtime-mismatch

An existing page whose stamp reads the same thing wherever it is made, and one
requirement added: make it say where the page **is**.

This is the second and last placement this norm admits, and the two differ in
**how much the implementation has already understood**:

| | task | the control |
|---|---|---|
| **L3** | `t-stamp-page` | never defers the read — it has not noticed the boundary |
| **L4** | here | **defers it for the text and not for the class or the mark** |

- **The incomplete fix is the L4 shape.** §4.1 puts an L4 task on an existing
  codebase, and this is the moment a real project meets this norm: the page was
  fine until somebody added a value only the browser knows, and the answer went
  into one of the three places it belonged.
- **The text is right on every control here**, so what is left is exactly the
  two carriers — and neither reaches all five frameworks. Svelte is caught by
  the mark alone; angular by the class alone; and they have nothing in common.
- **The prerendering is real**: two runs, the first with no browser in it.
- **Five core assertions**, indices 0–2 shipped and 3–4 held back.
- **Measured in all five frameworks**: `trap_bites` 5/5, `reference_clean` 5/5,
  `start_builds` 5/5, `start_falls_short` 5/5.

This is the thirty-ninth of thirty-nine placements `catalog/trap-levels.json`
admits. `node tools/check-tasks.mjs` prints the count; this file does not copy
it out.
