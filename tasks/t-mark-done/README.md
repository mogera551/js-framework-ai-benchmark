# t-mark-done — a trap task at L2 for n-list-row-interaction-lost

A to-do list that keeps itself in order — not done above, done below — with a
note box on every row.

- **Level** L2. §4.1 names to-do lists and toggle-complete among its
  standard-CRUD examples. What changes the list is not a row being added: it is
  an item being marked done, which sends it to the end and moves everything
  below it up.
- **The interaction state is where the cursor is** — the third of the four
  things the norm names: "focus, scroll position, a text selection, or text
  typed but not yet submitted". `t-add-to-top` at L1 takes the first and the
  fourth. Here the reader loses not only the word they were half-way through but
  their place in it.
- **The mistake has only one shape and this task does not pretend otherwise.**
  A row's identity is rebuilt with the list; that is what this norm *is*. What
  varies across its four placements is what changes the list, and which kind of
  interaction state is being held when it does.
- **The damage is to a row nobody asked to change.** Gamma is not the item being
  marked done. It only moves up because the item above it left.
- **Five core assertions**, indices 0–2 shipped and 3–4 held back.
- **Measured in all five frameworks**: `trap_bites` 5/5, `reference_clean` 5/5.
