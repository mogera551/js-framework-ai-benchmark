# t-clear-while-filtered

A **Comprehension** task (§4.1), at L2. The first one in this repository, and
the first §4.5-e answer schema and answer key of any task.

## Why this one exists

§12's Stage 2 row asks for "Comprehension answer schemas **and their answer
keys**" among the things authored before Stage 4. The version held none — no
Comprehension task at all — and §131.7 recorded it as one of four rows with
nothing in them.

## The question, and why it is a comprehension question

The filter is set to **active**; the reader presses **Clear completed**. What
happens to the list they see?

`clearCompleted` takes the done rows off the list. `visibleTodos`, with the
filter at `active`, returns the rows that are *not* done. **The rows
`clearCompleted` removes are exactly the rows the filter was already hiding**, so
the set `visibleTodos` returns is the same before and after and nothing visible
changes. Reading either file alone gives the wrong answer — the behaviour is the
composition of the two, which is what makes it worth asking.

## The three parts, and the two places they live

§4.5-e: "a machine-checkable object with three separately checkable parts: a
fixed-vocabulary classification of the behavior asked about, the set of impacted
files, and the set of impacted symbols", and "each part is one independently
failable core assertion, so a Comprehension task carries three of them and
clears `n_core_min` without new authoring".

**The schema and the key are not kept in the same place, and that is the point.**

- `answer/schema.json` is **visible**. It fixes the classification vocabulary,
  which `schema/aoi-trace-0.6.schema.json` says in its own words is "per-task and
  is fixed with the task specifications at Stage 2, not here". The subject has to
  see it, or §4.5-c's derivability constraint cannot hold: the acceptance set
  must follow from what the subject can read.
- `core/key.json` is **harness-held**, beside `core/assertions.mjs` and never in
  the working tree. It is the oracle the answer is graded against, and shipping
  it would be shipping the grade.

An earlier draft of this task put both under `answer/`. That is a directory laid
beside the task rather than one the harness holds.

## One key for five frameworks

`src/lib/store.ts` and `src/lib/filter.ts` are **identical in all five reference
trees**; only the component wrapper differs, and the impact scope rule the prompt
states — *every file under `src/lib/`* — puts the component outside the answer.
So the key is the same for the whole panel, which is the property the one-file
core sets of the other tasks have, reached here by the code rather than by the
assertions.

## What the core run does

There is no mounting shim: the acceptance set reads an answer object (§2.2) and
never touches the DOM. `core/<framework>/core.test.ts` runs three things, and
only the first is the acceptance set.

1. **CORE passes on the reference answer** — what §3.6's gate 3 asks of every
   task, the core set on the untouched reference. For this type the reference is
   the answer key, since the subject produces an answer and not code.
2. **The key is true of the tree it ships with**: the files it names exist and
   export the symbols it names. Without this, 1 is key against key and says
   nothing, and the key could drift from the code it describes unnoticed.
3. **Three wrong answers, each wrong in exactly one part, each failing exactly
   the assertion for that part.** "Independently failable" is §4.5-c's
   requirement, and this demonstrates it rather than asserting it — the same job
   the trap tasks' negative controls do.

## Gate 3

§3.6's removal loop was run against this task on all five frameworks -- g1 to
g4 verified everywhere. That is corroboration and not a re-freeze; the panel is
frozen and its gate rows stand on `t-note-list`. What it settles for this task
is that the arrangement holds in a real scaffold: the harness-held key is
copied in by `measure-gates.mjs`'s `harness_files`, the acceptance set runs
with no framework plugin at all because it reads an answer object rather than
the DOM, and the key is true of the tree in every one of the five.

## What it does not ship

**(d), the equivalence pair set, is not owed.** §4.5's own list of exemptions
names trap tasks alone, and an earlier revision of this file read that as
settling the matter. §4.5-d fixes the pool's membership itself and puts this
type outside it on its own ground: "A Comprehension artifact is a structured
answer (§4.5-e) and code equivalence is not defined on it, so it is out on that
ground". The pool is "the ten framework-independent code-producing tasks:
Generation ×4, Repair ×2, Migration ×2, Modification ×2".

**(f) is not due** — §12's Stage 3 row takes the gold document set by name.

The shipped remainder of (c) is **empty**, which is a property of the type: every
part of the answer object is one of the three core assertions, so there is no
remainder. The prompt alone carries the question, the vocabulary and the impact
scope rule, which is what §4.5-c's derivability constraint asks for.
