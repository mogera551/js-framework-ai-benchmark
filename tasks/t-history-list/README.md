# t-history-list — a trap task at L2 for n-partial-state-observed

A list of words, a count of them, and a **record of every state the page has
been in**. The record is what makes this task possible at all.

`n-partial-state-observed` is about two values that should move together being
seen mid-move. Every assertion a core set can write reads the DOM *after* it has
settled, and by then the pair has caught up: **the transient is gone before
anything can look at it.** The record is an ordinary audit panel, it follows
from the prompt alone, and it is the only thing that leaves a one-render state
still there to fail on.

- **Level** L2. `catalog/trap-levels.json` admits L2 through L4 and not L1: a
  minimal build has no second value for the first to be out of step with.
- **First in this repository against this norm.** L3 and L4 are still owed.
- **Five core assertions**, indices 0–2 shipped and 3–4 held back.
- **Measured in all five frameworks**, and the measurement changed the task
  twice. See `negative-control/README.md` — what it takes to make the two
  values tear is a property of the framework, and pretending otherwise produced
  a false `reference_clean` in solid and a silent `caught=0` in angular.
