# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five **re-issues every row's id when the list changes**, and nothing
else is changed — one line, the same line, in all five:

    const next = [theNewWord, ...words];
    setWords(next.map((w, i) => ({ ...w, id: `row-${i}-${w.text}` })));

A row's identity is rebuilt along with the list, so every row is thrown away and
made again. That is what a page does when it re-normalises its list after every
edit, and it is `n-list-row-interaction-lost` exactly.

**This is not the mistake the other list norm is trapped with, and that is
deliberate.** `n-list-row-state-follows-wrong-row` is trapped four times over by
identifying rows with their **position**, which keeps the node still and hands
it a different row: the state *moves*. This norm is "a change to a list discards
interaction state a row was holding", and discarding is not moving. **The focus
does not go to the wrong row — it goes nowhere.** Using the position mistake
here as well would make two placements one trial.

**The changing part is on the item, not in the key expression, and that is a
measurement.** The control was first written as a key that mixed in the length
of the list — `key={`${word.id}-${words.length}`}` and its four equivalents. It
bit react, vue, svelte and solid. **It did not bite angular**: angular computes
the track key for the views it already has by calling the track expression again
against *current* component state, so both sides of the comparison read length 4
and nothing is rebuilt. The mistake was unreachable from the key expression. An
id stored on the item cannot be recomputed.

**Solid needs no key at all.** `<For>` is keyed on the item's own reference, and
re-issuing the ids builds new objects, so a row is a new row for the same reason
it is in the other four — the same one line does it.

**Nothing is disturbed while the list holds still.** That is why shipped
assertion 2 passes over every control: it focuses a field and types into it and
never changes the list, so no reconciliation happens at all.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-add-to-top.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.
