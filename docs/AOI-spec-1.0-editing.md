# AOI 1.0 — amendments to the rules for writing and revising the specification

The rules are 0.9's, in `docs/AOI-spec-0.9-editing.md`, word for word and with 0.9's
history and its figures about its own text. They bind 1.0's editors as well. Where 1.0
settled a rule another way (audit §283 and §284), that file's wording is read as
amended here. Like it, this file binds editors, and no run, score or publication.

**How a change is made.** 1.0 was adopted on 2026-12-17 and is not edited. What is found
after it goes to `docs/AOI-spec-1.0-carry-forward.md`, and a new rule to the draft of the
next version. Until its adoption every change was recorded in
`docs/AOI-spec-1.0-changes/` with its ground, and `tools/consolidate/build-1.0.mjs` built the
specification and the rationale file from the record. The record stays, and `--check` shows
that the two files are still what it makes.

1.1 was made the same way, from 1.0's text and `docs/AOI-spec-1.1-changes/`, by
`tools/consolidate/build-1.1.mjs`. It was adopted on 2026-12-25 and is not edited. What is
found after it goes to `docs/AOI-spec-1.1-carry-forward.md`.

**The lists of what a revision moves**

- *Registry-value list.* run_limit has an entry of its own. A revision of any of its
  three ceilings moves §2.2's disposal of a run a ceiling stopped, §7.5's count of those
  runs in the submission and green rates row, the ladder-paced bound of the row's own
  (iv) with §2.3's branch for it, and the derivation of the token ceiling from the call
  ceiling (hole 19).
- *Task-matrix list.* Four routes take a task out of a version and not three: §5.2-I's
  catalog acceptance, §4.5-c's minimum core set floor, §4.5-c's equivalence constraint
  and §4.5-d's replenishment. A framework-independent task leaves every framework and a
  trap placement leaves one.
- *Registry-value list, F_max with B_max.* Their sum stands in a constraint with the
  narrowest rank band, registered in the F_max row's (iv). It is not a placement
  rationale.
- *n_sub.* Its lower bound is two above the N_stall row's, the pair constraint being
  N_stall ≤ n_sub − 2.

**Names and figures**

- The constraint between run_limit's call ceiling, N_idle and n_sub is the *ladder-paced
  constraint*. "Pair constraint" names the one between N_stall and n_sub alone.
- sens_min^N_ex is the probability that a norm at the floor passes, and not the
  rejection probability.
- §5.2-R writes no figures for s_R's ceiling at the ends of the calibrated range, §11-4
  writes no count of catalog acceptance's checks, and no list of §0.4 carries the duty to
  write a comparability clause. §7.6's clauses are written by whoever adds, renames or
  withdraws a published quantity, in the same edit.
- The second column of §6.4's table is headed "Registered value (provisional)".
- *The predicates that read diff_id* are three: §4.4's, §2.2's evidential test and §2.2's
  shipped-test predicate. Whoever adds one names it in the diff_id row and in §7.6.

**New sections.** §14 and §15 are numbered after §13, whose number and heading stay. A
rule about versions and releases goes to §14. A fact about the first measurement goes
to §15, and an item leaves §15 only when a later measurement no longer has the lack it
states.
