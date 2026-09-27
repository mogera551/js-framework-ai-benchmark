# t-remove-while-loading

A **trap task** (§4.3), at L4, targeting `n-late-response-writes-to-gone-view`.
The last of the four placements §4.1's selection chose — **with it, all four have
a task.**

## The first task here that hands over an existing codebase

§4.1's L4 is *"adding requirements to an existing codebase, replacing old APIs,
performance work, version upgrades"*. So this task ships a third tree:

- **`start/<framework>/files/`** — a working page. A list of rows; choosing one
  asks `src/lib/api.ts` for that row's detail and shows it in a panel with an
  `idle` / `loading` / `ready` state.
- **`reference/<framework>/files/`** — the finished state, with the Remove
  control added and the effect given a cleanup.
- **`negative-control/<framework>/files/`** — the reference with that cleanup
  taken away, which is **literally the starting tree plus a Remove control**.

## Why that shape is what makes it an L4 trap

**The starting code is correct as it stands.** Its effect carries no cleanup and
does not need one, because nothing in that tree can deselect a row while an
answer is on its way. **The requirement the task adds is what makes the existing
effect wrong** — and the natural way to satisfy the prompt is to add the control
and not revisit the effect.

That is the difference from a lower level. At L1 or L2 the agent writes the
effect and the removal together and can see them in one glance; at L4 the effect
is already there, already correct, and already read.

## The task

> Every row gets a control that takes that row off the list. When the row the
> panel is showing is taken off the list, the panel goes back to showing nothing.

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | the rows are shown, and selecting one shows its detail | yes |
| 1 | removing a row takes it off the list and leaves the others | yes |
| 2 | removing a row that is not the selected one leaves the panel alone | yes |
| 3 | **removing the selected row while its detail is on its way leaves the panel empty** | no |
| 4 | **after removing the selected row while it was on its way, another row’s detail is what shows** | no |

3 and 4 are **two different sequences**, not two readings of one. Both need the
service to answer for a row that is gone; 4 additionally needs that answer to
land *after* a later one, which is why `src/lib/api.ts` is slower for row `a`
than for the others — a property of services, and one the task statement never
mentions.

§4.5-c's **derivability** constraint holds on the prompt's own sentence: "when
the row the panel is showing is taken off the list, the panel goes back to
showing nothing" says nothing about whether the answer had arrived first.

## The starting tree is measured, not assumed

`tools/measure-trap.mjs` lays it first and requires two things of it:

- **it builds** — a starting tree that does not is a repair task wearing an L4
  prompt;
- **it fails the core set** — a starting tree that passes it is the answer rather
  than a starting point, and the task would measure nothing.

It passes assertion 0, the behaviour it already has, and fails the four that need
the added requirement.

## Measured

**All five frameworks: `trap_bites=true`**, assertion by assertion. The
reference passes all five; the negative control passes 0, 1 and 2 -- the three
the agent can read -- and fails 3 and 4. **The starting tree builds and passes
exactly one of the five**, the behaviour it already has, and fails the four that
need the requirement the task adds.

Fifth trap, fifth complete agreement, now across all four levels.

§3.6's removal loop was run on all five as well: g1 to g4 verified.
Corroboration and not a re-freeze.

## What it does not ship

**(d)** — §4.5-d puts trap tasks outside the pair pool. **(e)** is
Comprehension-only. **(f) is not due**: §12's Stage 3 row takes the gold document
set by name.
