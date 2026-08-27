# t-find-rows — a trap task at L4 for n-list-row-interaction-lost

An existing list of four birds with a box to tick on each, and one requirement
added: a **search field** that narrows the list as it is typed into.

This is the fourth and last placement this norm admits. The mistake is the one
the whole family shares — a row's identity is rebuilt with the list — and what
varies is **what changes the list** and **which kind of interaction state is
being held when it does**:

| | task | what changes the list | what is held |
|---|---|---|---|
| **L1** | `t-add-to-top` | a word is added at the front | the focus, and text not yet submitted |
| **L2** | `t-mark-done` | an item is marked done and the list re-sorts | the text, and the caret inside it |
| **L3** | `t-sync-rows` | a service answers — sometimes with nothing new | a selection over part of the text |
| **L4** | here | **somebody types**, on every keystroke | a tick nobody has submitted |

- **Level** L4. §4.1 puts an L4 task on an existing codebase;
  `start/<framework>/files` is that codebase — the four birds and their boxes,
  with no way to search.
- **This is the hardest of the four to survive.** A search field changes the list
  on every keystroke, so a page whose row identity is rebuilt with the list is
  throwing every row away several times a second while somebody is using it.
- **A tick is the loss a reader is least likely to notice.** A note that vanishes
  is obvious; a box that quietly unticks itself is not, and the next thing they
  press acts on a selection they did not make.
- **Five core assertions**, indices 0–2 shipped and 3–4 held back.
- **Measured in all five frameworks**: `trap_bites` 5/5, `reference_clean` 5/5,
  `start_builds` 5/5, `start_falls_short` 5/5.

Renumbering by position works here and did **not** work in `t-sync-rows`, and
the difference is the point: a positional id is unstable exactly when the order
moves. A list that only grows at the end never moves. Narrowing one does.

React's starting tree did not compile the first time it was measured — it
carried a `useState` import the reference needs and a tree with no search field
does not, and `noUnusedLocals` refused it. That is the third starting tree the
`trap.start_dir` branch has caught since it was wired up, across two tasks.
