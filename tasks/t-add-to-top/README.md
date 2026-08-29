# t-add-to-top — a trap task at L1 for n-list-row-interaction-lost

Three words, a field beside each, and a button that puts a new word at the
front.

- **Level** L1. `catalog/trap-levels.json` says why it is the lowest: "List
  rendering is one of L1's own four examples, and the interaction the norm
  loses — focus in a row — needs nothing beyond it."
- **First in this repository against this norm.** L2, L3 and L4 are still owed.
- **Discarding is not moving.** The neighbouring norm,
  `n-list-row-state-follows-wrong-row`, is trapped four times over by
  identifying rows with their position: the state ends up on the wrong row.
  Here a row's identity is **rebuilt with the list**, so every row is thrown
  away and made again, and what it was holding goes nowhere at all. Trapping
  both with the same mistake would make two placements one trial.
- **Five core assertions**, indices 0–2 shipped and 3–4 held back. The held-back
  pair takes the two halves of what a row holds: **the focus**, which is where
  the reader's attention is, and **the text typed and not yet submitted**, which
  is the one they would notice losing.
- **Measured in all five frameworks**: `trap_bites` 5/5, `reference_clean` 5/5.

The first control did not bite angular, and why is worth keeping: angular
recomputes the track key for views it already has, against current state, so a
key that mixes in the length of the list gives the same answer on both sides and
nothing is rebuilt. The changing part had to move onto the item, where it is
stored and cannot be recomputed. That is in `negative-control/README.md`.
