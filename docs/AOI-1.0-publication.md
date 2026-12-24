# AOI 1.0 — publication

AOI measures how well AI coding agents work with five JavaScript frameworks: Angular,
React, Solid, Svelte and Vue. Version 1.0 was adopted on 2026-12-17. It ran no measurement
of its own. It takes the one made under 0.9, **AOI@2026-12**, as its first: 5,600 runs, five
frameworks at two models (claude-opus-5-5 and claude-sonnet-5-5).

| What you want | Where it is |
|---|---|
| The values, the version stamp and every diagnostic row | `docs/AOI-0.9-publication.md`, and `corpus/publication-0.9.json` for a program |
| The rules the values were made by | `docs/AOI-spec-1.0.md` |
| What the measurement lacks | §15 of the specification |
| What the next measurement changes | `docs/AOI-spec-1.1-carry-forward.md` |

The publication keeps 0.9's name. Its stamp and its registry object are 0.9's, and 1.0
moves no published value.

## The result, and how far it can be trusted

| Framework | AOI-total | 95% interval |
|---|---|---|
| Svelte | 63.14 | 63.03–63.28 |
| React | 62.92 | 62.69–63.14 |
| Solid | 62.82 | 62.56–63.06 |
| Angular | 62.15 | 61.79–62.47 |
| Vue | 59.88 | 57.88–62.63 |

**Do not read this table as a ranking.** Four things stand against it:

1. **Most of the index did not vary.** Five of the seven scored axes took one value for
   every framework at both models. The models solved nearly every task, and almost never
   opened a framework's documentation.
2. **What is left rests on few runs.** The whole spread is 3.25 points. Most of Vue's
   distance comes from six runs of twenty at one model, whose first submission was not yet
   right. All six ended right.
3. **The order of the first two depends on a setting that was read wrongly.** A run that
   takes too many steps without submitting is given a hint, and then counts as not
   completed unaided. The limit was set at 10 steps from twenty pilot runs. The rule asks
   for all 160, which give 6. At 6, React would stand at about 61.91 and Svelte at 61.79.
4. **The intervals cover the runs and not the choice of tasks or models.**

§15 of the specification gives the full list, 28 items.

## What has changed since the publication was written

The publication is dated 2026-12-13 and was written under 0.9. It is kept as it was. Where
it says one of these, read it so:

- **"Withheld".** 0.9 held out a second wording of every task, though the scored runs used
  both. 1.0 publishes it: the wordings, the answer keys of the two Comprehension tasks, and
  the 2,800 runs made under it. Every published value can now be re-derived from the set.
- **The held-out side.** `task.json` still names the second wording under
  `variant_split.held_out`. That is the side it was on when the runs were made, and the
  file is frozen.
- **"carry-forward" and "item".** The numbers are those of 0.9's record. 1.0's record keeps
  them.
- **The pilot runs.** The 1,028 runs of 0.9's Stage 4, which the calibrated values were read
  from, are now in the set. For 828 of them the submitted files were not kept, and the trace
  names them by hash alone.

## What has been found since

Four faults of the programs that ran and graded the submissions failed code that was
right, or graded files that had not been written yet. All were found while the next
version was made, and the affected runs were read again.

**No place in the table changes. One score does: Angular's would be 62.14 and not 62.15.**
The intervals of Angular, React and Solid would move by 0.01. Every run involved went on to
end right. Some diagnostic rows would differ, and are left as they were published.

| Fault | Reached | What would differ |
|---|---|---|
| Solid's pages that hold a `<form>` did not mount in the grading environment | 56 first submissions, one task, Opus | Solid's first-pass success rate under C2 and C3: 0.9868 and not 0.9377 |
| Angular components that use signal inputs, signal queries or constructor injection were not compiled as Angular's own build compiles them | 3 first submissions, one task, Opus | Angular's first-pass success rate under C2 and C3: 0.9982 and not 0.9956; R1: 0.0229 and not 0.0292 |
| When a model wrote its files and submitted in one step, and the write was refused for its form, the submission still ran on the old files | 25 first submissions (Vue 17, Svelte 6, Angular 2), three tasks | First-pass success rate under C2 and C3: Vue 0.9447 and not 0.9325, Svelte 0.9930 and not 0.9772, Angular 0.9974 and not 0.9956 |
| One task's test pressed a button two or three times with no pause. No user can do that, and React does not redraw between such presses | 13 first submissions, one task, React | React's first-pass success rate under C2 and C3: 1 and not 0.9974; Angular's score; and React's L curve, below |

Each row is that fault alone.

**Do not read React's L curve as published.** L asks whether code is still right the first
time as more documentation is put before the model. The published curve falls for React
alone, from 100 to 96.67 at 8,000 tokens and 83.33 at 32,000. All of that fall is the
fourth fault. Without it React stays at 100.

Items 26 to 29 of `docs/AOI-spec-1.0-carry-forward.md` give the evidence and every row.

## What is still withheld

Still withheld is the core acceptance set, the assertions that decide whether a submission
is right. An agent that had read them would not be tested by them. Each trace holds their
verdicts, assertion by assertion.

## Comparing with another version

A value of AOI@2026-12 is compared with a later version's under §7.6 of the specification.
The registry of this measurement is registry@ef3852f8a1966801 together with its extension,
registry-stage5@99646d24a0c4407d, which holds the two token counts the boilerplate
deduction is scaled by.
