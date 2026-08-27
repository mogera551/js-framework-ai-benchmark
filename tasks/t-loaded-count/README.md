# t-loaded-count — a trap task at L3 for n-partial-state-observed

A page that fetches rows from a service, says where it is up to, and **notes how
many rows it loaded, once, when loading finishes**.

- **Level** L3. §4.1 names API communication and loading handling among
  production features, and that is what moves the two values here.
- **The two values are the rows and the status, and neither is a function of the
  other.** At L2 the pair was a list and a count of it, where one is readable
  off the other. A status word is not readable off a list.
- **This placement needs no record, which is why it is not L2 told again.**
  `t-history-list` could only see the torn state by having the page log every
  state it had shown. Here the page itself reads the torn state — that is what
  writing a note on a transition *is* — and what it writes stays wrong. A
  settled page is enough to catch it.
- **Five core assertions**, indices 0–2 shipped and 3–4 held back. The two held
  back catch different wrongnesses: the first load's note says `Loaded 0 rows`
  beside three rows, and the second's says `Loaded 3 rows` beside six.
- **Measured in all five frameworks**: `trap_bites` 5/5, `reference_clean` 5/5.

The service is asked how many rows the page already has rather than keeping a
count of its own, so what a mount sees does not depend on what was mounted
before it. That is not a stylistic choice — a service with its own counter made
an earlier task in this repository answer differently depending on assertion
order.
