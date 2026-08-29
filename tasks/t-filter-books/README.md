# t-filter-books — a trap task at L4 for n-stale-response-overwrites-fresh

An existing page that lists books and re-fetches on **Refresh**, with two
controls added in its place: a category and an order, each asking the service
again as soon as it is pressed.

This is the second and last placement this norm admits, and the two differ in
**what is wrong with the guard**:

| | task | the control |
|---|---|---|
| **L3** | `t-search-books` | there is no check at all |
| **L4** | here | **there is a check, and it is scoped per control** |

- **The guard is not missing. It is too narrow.** The answer to the order
  control's last question is still the order control's latest answer, so it is
  written down — it is just no longer the *page's* latest answer.
- **That is the mistake made after learning about this norm.** One control, one
  counter, is the obvious thing to write, and it is right until a second control
  exists. Adding the second control is exactly the requirement §4.1's L4 asks
  for, and it is what turns a correct guard into a wrong one.
- **Level** L4. `start/<framework>/files` is the existing codebase: the list and
  a Refresh button, with no category, no order and nothing to get out of order.
- **Five core assertions**, indices 0–2 shipped and 3–4 held back. Each shipped
  one answers a question before asking the next, so only ever one answer is in
  the air.
- **Measured in all five frameworks**: `trap_bites` 5/5, `reference_clean` 5/5,
  `start_builds` 5/5, `start_falls_short` 5/5.

Two things went wrong on the first measurement and both are recorded where they
happened: assertion 1 expected the wrong year order (Bleak House is 1853, before
The Waste Land's 1922), and react's and solid's starting trees declared the two
lists of categories and orders that a tree with neither has no use for, which
`noUnusedLocals` refused.
