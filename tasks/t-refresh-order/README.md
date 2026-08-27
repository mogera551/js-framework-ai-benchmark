# t-refresh-order — a trap task at L3 for n-list-row-state-follows-wrong-row

A list fetched from a service, a box beside each row, and a **Refresh** that
brings the same rows back in a different order.

- **Level** L3. §4.1 names API communication among its production features. The
  list is not the page's to arrange: it arrives from a service, and the service
  ranks it differently each time it is asked.
- **What separates the three placements is what moves the list.** L1 takes a row
  off the front; L2 chooses a filter, or marks an item done so it leaves the
  view; L3 permutes the whole list from outside the page. **A permutation is the
  sharpest**: with every box written in, all three pieces of writing go to a
  different wrong row at once, and no off-by-one reading survives it.
- **There is no third kind of surviving state**, and the header says so rather
  than inventing one. Two things live through reconciliation — the DOM node's
  state and the component instance's — and the first two placements have one
  each.
- **Five core assertions**, indices 0–2 shipped and 3–4 held back.
- **Measured in all five frameworks**: `trap_bites` 5/5, `reference_clean` 5/5.

The service is asked which round it is being asked for rather than counting for
itself, so what a mount sees does not depend on what was mounted before it — the
same guard `t-loaded-count` uses, for the same reason.
