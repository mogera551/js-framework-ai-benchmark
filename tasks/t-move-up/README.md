# t-move-up — a trap task at L4 for n-list-row-state-follows-wrong-row

An existing list of three rows with a box beside each, and one requirement
added: **Move up**, which swaps a row with the one directly above it.

This is the fourth and last placement this norm admits. What separates the four
is **what moves the list**:

| | task | what moves the list |
|---|---|---|
| **L1** | `t-drop-first` | a row comes off the front, and everything below shifts by one |
| **L2** | `t-show-detail` | a filter is chosen, or an item is marked done and leaves the view |
| **L3** | `t-refresh-order` | a service sends the whole list back in another order |
| **L4** | here | **two rows swap, and nothing else changes** |

**This is the smallest move of the four and the crispest failure.** A removal
shifts everything below by one and can be read as an off-by-one; a permutation
scatters. A swap leaves two labels on the wrong things and every other row
untouched.

**There is no third kind of surviving state, and none of these four tasks
pretends to have found one.** Two things live through reconciliation — state
held by the DOM node (a box's contents, `t-drop-first`) and state held by the
component instance (whether a row is open, `t-show-detail`) — and the family has
one placement for each. The other two vary what moves the list.

- **Level** L4. §4.1 puts an L4 task on an existing codebase;
  `start/<framework>/files` is that codebase — the rows and their boxes, with no
  way to move a row.
- **Five core assertions**, indices 0–2 shipped and 3–4 held back.
- **Measured in all five frameworks**: `trap_bites` 5/5, `reference_clean` 5/5,
  `start_builds` 5/5, `start_falls_short` 5/5.

The starting tree did **not** build the first time it was measured. react's and
solid's carried a state setter and a loop index that the reference binds and the
starting tree has no use for, and `noUnusedLocals` refused them. That is the
first thing the newly-wired `trap.start_dir` branch caught — on the first task
authored after wiring it, having never run before at all. §4.1 asks the tree to
build; nothing had been asking.
