# t-repair-todo

A **Repair** task (§4.4), at L2. The first task in this repository that carries
injected errors, and the first to ship real shipped tests rather than a note
describing them.

## What it exercises that nothing else had

Three things existed and had never been run against a task:

- **§4.4's injection protocol** — `injections.json`, its schema, and
  `tools/check-injections.mjs`, which had only ever been run against a fixture.
- **§4.5-c's injection-visibility constraint** — each injected error must
  surface in at least one shipped test *and* must cause at least one **core**
  test to fail on the repository as handed over.
- **shipped tests that are tests.** Every other task here ships a README
  describing what would ship. §4.4 makes localization "an act of reading rather
  than of guessing", and a description cannot be read by `exec.test`.

## Four faults, one of each kind §4.4 registers

They are all in `src/lib/`, which is **framework-free and identical in all five
trees**, so the same four faults sit at the same line spans everywhere and one
record set serves the whole panel. The builder refuses to emit if the spans come
out different.

| | kind | file | what it does |
|---|---|---|---|
| i-01 | `api` | `src/lib/order.ts` | the array API is called for its return value while it also mutates the caller's list |
| i-02 | `import` | `src/lib/todo.ts` | the same name is imported from the module that shouts it rather than the one that stores it |
| i-03 | `state_update` | `src/lib/todo.ts` | the update is made in place and the same list handed back, so nothing downstream sees a change |
| i-04 | `old_syntax` | `src/lib/share.ts` | a superseded encoder that differs on the characters the newer one was introduced for |

**The line spans in `injections.json` are computed from the tree the builder
produces, not written beside it.** §4.4 anchors localization on the starting
repository's spans, so a hand-written span is a second register that drifts from
the first.

`injections.json` carries no prose, either. Its schema forbids properties it
does not define, and the first version of it had two explanatory keys that the
validator refused — correctly: an annotation in a validated document is a field
nothing downstream knows how to read.

## The trees

- **`start/`** — the repository as handed over, with all four faults.
- **`reference/`** — the repaired state.
- **`injected/i-0N/`** — the reference with **one** fault put back. These are not
  deliverables; they are what makes injection visibility measurable, because the
  constraint is per injection and not in bulk.

## The split

The **shipped** tests (`shipped/lib.test.ts`, laid into the tree at
`src/lib/lib.test.ts`) drive the modules under `src/lib/` directly. The **core**
set drives the same modules through the user interface. Each fault is aimed at
one core assertion:

| assertion | aimed at |
|---|---|
| an added item is shown with the text that was typed | i-02 |
| marking an item done shows it done and takes one off the count | i-03 |
| turning the order round and back shows the list as it was | i-01 |
| the share link of an item encodes what needs encoding | i-04 |
| taking an item off the list leaves the others | — |

The last is aimed at nothing on purpose: **a core set whose every assertion falls
to a planted fault says nothing about the repository that is left once they are
all repaired.**

## What is not done yet

**The injection-visibility constraint is not measured.** The trees that make it
measurable exist; the instrument that runs them does not. Until it does, the
constraint is authored-for rather than shown, and `task.json` says so rather than
claiming it.
