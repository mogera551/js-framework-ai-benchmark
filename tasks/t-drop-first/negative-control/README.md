# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five **identifies the rows by their position** rather than by the
word, and nothing else is changed:

| | reference | negative control |
|---|---|---|
| react | `key={word}` | `key={i}` |
| vue | `:key="word"` | `:key="i"` |
| svelte | `{#each words as word, i (word)}` | `{#each words as word, i (i)}` |
| solid | `<For>` | `<Index>` |
| angular | `track word` | `track $index` |

Solid says it with a component rather than an attribute — `<For>` is keyed by
the item, `<Index>` by the position — but it is the same instruction the other
four give with a key, and the change is the same one line.

**The state that follows the wrong row is not the page's state.** It is the
box's, held by the DOM node and not by the implementation, which is why no
amount of care about the page's own values prevents it. Told that the second row
is still the second row after the first word goes, every framework on the panel
correctly keeps that box where it is and changes the word beside it. What was
written beside Beta ends up beside Gamma.

**The words are right on both.** That is why all three shipped assertions pass
over every control: the list is Beta then Gamma either way, and nothing shipped
looks in a box after the list has changed.

**This one is not a claim about scheduling.** Every earlier trap for the
partial-state family turned on when a framework flushes, and two of them had to
be corrected by measurement. Here the five frameworks are being told the same
thing five ways, and all five obey it.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-drop-first.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.
