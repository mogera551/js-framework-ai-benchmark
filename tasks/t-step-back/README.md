# t-step-back — a trap task at L4 for n-partial-state-observed

An existing page — a list of words and a running total of their letters — with
one requirement added: **Step back**, which returns the page to the state it was
in before the last change.

This is the third and last placement this norm admits. What separates the three
is **what reads the torn state**:

| | task | what reads it | what the assertion reads |
|---|---|---|---|
| **L2** | `t-history-list` | the page's record of every state it has shown | the record |
| **L3** | `t-loaded-count` | the page's own note, written once when loading finishes | the note |
| **L4** | here | nothing reads it — **it is returned to** | the page |

At L2 the norm's whole difficulty is that a state that lasted one render is gone
before an assertion reading a settled page can look at it, so the page had to
keep a log. At L3 something reads the torn state once and keeps what it read.
Here the assertions never look at a record at all: Step back walks the page into
a state it was never meant to be in and leaves it there, and what fails is a
list one word long under a total of zero.

**A stack that records every state is still what makes it reachable**, and that
is not hidden: a state that lasted one render has to have been written down by
*something* for anything later to reach it. What changes across the three levels
is who wrote it down and what the wrongness looks like on the page.

- **Level** L4. §4.1 puts an L4 task on an existing codebase and asks for a
  requirement to be added to it; `start/<framework>/files` is that codebase —
  the list, the total and Add, with no Step back and nothing written down.
- **Five core assertions**, indices 0–2 shipped and 3–4 held back.
- **Measured in all five frameworks**: `trap_bites` 5/5, `reference_clean` 5/5,
  `start_builds` 5/5, `start_falls_short` 5/5.

The last two of those had never been measured for any task laid out by
`tools/new-trap-task.mjs`. `measure-trap.mjs` builds the starting tree and runs
the core set on it whenever `trap.start_dir` is set, and the generator had never
written `trap.start_dir` — so five of the six L4 tasks in this repository
carried the sentence "it builds, and it fails the core acceptance set" in their
headers with nothing behind it. The generator writes it now, the five gate specs
were backfilled, and all six were re-measured.
