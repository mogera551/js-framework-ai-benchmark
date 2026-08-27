# t-search-books — a trap task at L3 for n-stale-response-overwrites-fresh

A search field that asks the service on every keystroke, and a service that is
slower for a shorter term.

- **Level** L3. §4.1 names API communication among its production features.
  Search as you type is the shape in which almost everyone meets this norm: two
  requests are in the air at once, and the one asked first is not necessarily
  the one that answers first.
- **First in this repository against this norm.** L4 is still owed.
- **The slowness is not a contrivance.** A broader query is more work, so `a`
  takes longer than `ab`. Nothing about the ordering is under the page's
  control; what is under its control is whether it kept track of which question
  it was answering.
- **What the page ends up showing is not a transient**, which is what makes this
  norm worth trapping. The stale answer lands last and stays. No later render
  corrects it, and no amount of settling reveals anything else.
- **Five core assertions**, indices 0–2 shipped and 3–4 held back. Every shipped
  one finishes a search before beginning the next, so only ever one answer is in
  the air.
- **Measured in all five frameworks**: `trap_bites` 5/5, `reference_clean` 5/5.

Nothing here turns on batching or flush order: the two answers are thirty and
ten milliseconds apart, which is not a scheduling detail in any of the five.
