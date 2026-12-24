# AOI 1.1 — publication

AOI measures how well AI coding agents work with five JavaScript frameworks: Angular,
React, Solid, Svelte and Vue. Version 1.1 asks one question. **Does the framework change how
much an agent has to write before its work is right?**

On these tasks and at these two models, it does. Agents wrote more to get there with Angular
than with Svelte, React or Solid, and less with React than with Solid. No other order
between the frameworks is claimed.

<!-- generated:main -->
| Framework | Effort to a right page, against the five's average | 95% interval | Median run, in tokens |
| --- | ---: | ---: | ---: |
| Svelte | −11.0% | −16.5% to −5.1% | 2,386 |
| React | −7.5% | −11.5% to −3.4% | 2,454 |
| Solid | −0.8% | −5.1% to +3.8% | 2,734 |
| Vue | +2.9% | −5.2% to +11.7% | 2,743 |
| Angular | +19.0% | +7.7% to +31.4% | 3,417 |
<!-- /generated -->

**Effort** is the number of output tokens a model wrote, its reasoning included, from its
first call to the first submission that passed every acceptance check. The table gives each
framework's difference from the average of the five, over 15 tasks. Fewer is better. The
median is over the framework's 120 runs.

| What you want | Where it is |
|---|---|
| Every figure of the comparison, for a program | `corpus/effort-1.1.json`, and `corpus/effort-1.1-beside.json` for what stands beside it |
| Each of the 1,000 runs, a line each | `corpus/effort-1.1-runs.csv` |
| What was fixed before the runs | `docs/AOI-1.1-registration.md` |
| The rules of the index | `docs/AOI-spec-1.1.md` |
| The scores on the nine axes, which 1.1 did not measure again | `docs/AOI-1.0-publication.md` |

## What was done

Two models, Claude Opus 5.5 and Claude Sonnet 5.5, each wrote the same small pages in all
five frameworks. An agent was given a task in words, a working project, and tools to read and
write files, build, run the tests that come with the task, and search the frameworks'
documentation. A run ended when a submission passed a set of checks the agent never sees.
The frameworks were Angular 20.3.29, React 19.2.8, Solid 1.9.15, Svelte 5.56.10 and Vue
3.5.41, each in the project its own tool creates.

- **The comparison: 600 runs.** 15 tasks written for it, 8 that make a page and 7 that change
  one, in two wordings, twice each.
- **Beside it: 200 runs** on ten tasks of version 1.0, and **200 runs** that change one page
  five times over.

**All 1,000 runs ended right.** So the share of runs that succeed does not tell these
frameworks apart at these models, and this version compares the effort instead.

The question, the measure, the test and what the result could say were fixed before any of
these runs was made. One thing was done otherwise, and is the first point under "How far it
can be trusted".

## The pairs that differ

Four of the ten pairs differ by the registered rule. The other six are not said to be equal:
with 15 tasks their difference cannot be told from chance.

<!-- generated:pairs -->
| Pair | Difference | 95% interval | p, adjusted for ten pairs | The same without the five runs of the repaired fault |
| --- | ---: | ---: | ---: | ---: |
| Angular wrote more than Svelte | +33.6% | +16.8% to +53.0% | 0.004 | 0.002 |
| Angular wrote more than React | +28.7% | +13.0% to +46.5% | 0.009 | 0.002 |
| React wrote less than Solid | −6.8% | −11.1% to −2.4% | 0.045 | 0.039 |
| Angular wrote more than Solid | +19.9% | +6.1% to +35.4% | 0.046 | 0.015 |
<!-- /generated -->

Angular against Solid and React against Solid are close to the line of 0.05. The first two
pairs are not.

## How far it can be trusted

1. **A fault was repaired part of the way through.** For the first 460 runs the tool that
   runs the tests told the agent which tests had failed and not why. In five of those runs
   the agent's own code had failed a test, and it searched for the reason blind. One Angular
   run wrote 105,000 tokens on a task that took the same model 2,000 to 4,000 in every other
   run. The runs were stopped, the tool was repaired, and the rest were made with it. No run
   was made again. The result is given with those five runs and without them, and a pair is
   named only where both agree.
2. **It is about small pages and two models of one maker.** It does not say what happens in a
   large application, on harder work, or with another model.
3. **It does not say why.** A framework is compared as its own project template sets it up,
   and the templates differ. Vue's turns on a compiler rule that questions every array
   access, and none of the others does. In 31 of Vue's 120 runs the first build failed, and
   in 26 of those the compiler said that a value might be undefined. Svelte's build does not
   check types. Angular's template alone comes with a test of its starting page, and agents
   often wrote it again.
4. **Angular's agents were given most of the hints.** A run that reads for ten steps without
   changing anything is given one. That happened in 21 of the 600 runs, 19 of them Angular's.
   The result stands without the runs given a hint.
5. **Three wordings were unclear.** In 11 of the 600 runs the first submission did what a user
   would want and failed a check all the same, because the task's text could be read in two
   ways about where an element stands on the page. Five of the 11 were Svelte's and none was
   Vue's. That is a fault of the tasks. The runs count as they were made.
6. **The author of the tasks knew 1.0's figures**, in which Angular's runs were also the
   longest. No difference between frameworks was looked at in choosing or writing one.

## Other readings

Apart from the first two, none of these decides anything. All were fixed before the result
was known. F compares the frameworks' differences with how much those differences change from
task to task, and p is the chance of an F as large if the framework made no difference.

<!-- generated:readings -->
| Reading | Tasks | Angular | React | Solid | Svelte | Vue | F | p |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **The main test**, as registered | 15 | +19.0% | −7.5% | −0.8% | −11.0% | +2.9% | 9.50 | 0.0001 |
| Without the five runs of the repaired fault | 15 | +16.1% | −6.5% | +0.4% | −10.5% | +2.5% | 9.77 | 0.0001 |
| Opus alone | 15 | +23.3% | −10.8% | −1.3% | −11.9% | +4.6% | 8.36 | 0.0001 |
| Sonnet alone | 15 | +14.8% | −4.1% | −0.3% | −10.0% | +1.2% | 4.46 | 0.004 |
| The tasks that make a page | 8 | +32.0% | −9.9% | −0.2% | −13.1% | −3.1% | — | — |
| The tasks that change one | 7 | +5.6% | −4.7% | −1.5% | −8.5% | +10.2% | — | — |
| The runs given no hint | 12 | +16.3% | −7.3% | −2.4% | −9.2% | +4.6% | 7.58 | 0.0003 |
| 1.0's ten tasks, run again | 10 | +17.3% | −6.5% | +1.1% | −5.9% | −4.1% | 3.21 | 0.017 |
| All 25 tasks | 25 | +18.3% | −7.1% | 0.0% | −9.0% | 0.0% | 11.76 | 0.0001 |
| The number of calls to the model | 15 | +8.8% | −10.8% | −6.7% | −1.8% | +12.6% | 9.40 | 0.0001 |
| The time the model took | 15 | +16.8% | −10.5% | −2.7% | −8.2% | +7.1% | 8.37 | 0.0001 |
| Tokens other than the code written | 15 | +22.2% | −9.5% | −2.7% | −9.1% | +2.3% | 11.53 | 0.0001 |
| Tokens with the refused calls in | 15 | +16.3% | −9.5% | −2.8% | −9.9% | +8.4% | 8.40 | 0.0001 |
<!-- /generated -->

Angular's extra effort is mostly in making a page and is small in changing one.

These three were read after the result was known, to see how far it leans on what was found.
The dollars are what the runs cost, tokens read included. Angular's projects hold more files,
and its agents read about twice as much.

<!-- generated:after -->
| Reading | Angular | React | Solid | Svelte | Vue | F | p |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| The eleven runs with an unclear wording, cut at their first submission | +18.8% | −7.3% | +0.3% | −13.6% | +4.8% | 13.78 | 0.0001 |
| Less the test files a run wrote | +17.8% | −7.3% | −0.5% | −10.7% | +3.2% | 9.12 | 0.0001 |
| Dollars in place of tokens | +38.8% | −11.3% | −16.0% | −8.3% | +5.5% | 13.89 | 0.0001 |
<!-- /generated -->

## Changing the same page five times

Does a change cost more as the page grows, and more in some frameworks? In this one series
the growth does differ between them (F 8.25, p 0.0002). Svelte began as the cheapest and its
later changes grew dearer than the others'. Vue's grew cheaper against them, partly because
its third stage was dear.

<!-- generated:arm -->
|  | Angular | React | Solid | Svelte | Vue |
| --- | ---: | ---: | ---: | ---: | ---: |
| Stage 1, against the average | +26.1% | −5.5% | −4.7% | −7.5% | −4.8% |
| Stage 2, against the average | +3.4% | +8.1% | +0.4% | −11.4% | +0.5% |
| Stage 3, against the average | −0.6% | −4.1% | −5.2% | −9.5% | +22.3% |
| Stage 4, against the average | +7.0% | +0.7% | −2.0% | +1.1% | −6.3% |
| Stage 5, against the average | +3.9% | −4.3% | −2.1% | +8.8% | −5.6% |
| **Growth a stage, 2 to 5, against the average** | **+0.9%** | **−3.1%** | **−0.4%** | **+7.5%** | **−4.4%** |
| 95% interval | −3.7% to +5.7% | −6.7% to +0.6% | −2.7% to +1.9% | +4.6% to +10.5% | −7.2% to −1.7% |
<!-- /generated -->

**This is one page and one series of five changes**, made eight times in each framework. It
does not show that Svelte grows dearer in general.

## Two more questions

**Is less boilerplate associated with less effort?** Weakly here: the rank correlation is
0.39 over ten points, a framework at a model each. The code in the final page is part of the
effort, so the two are not independent.

**Do compiler messages let an agent repair its own work?** Yes, wherever it was seen. In 43
runs the first build failed with messages, and all 43 were put right with no hint.

<!-- generated:questions -->
| Framework | First build failed | Of those, right in the end with no hint | Built before the first submission | Given a hint | Boilerplate count, Opus and Sonnet |
| --- | ---: | ---: | ---: | ---: | ---: |
| Angular | 0 of 120 | — | 115 of 120 | 19 of 120 | 967 and 793 |
| React | 6 of 120 | 6 | 101 of 120 | 0 of 120 | 815 and 715 |
| Solid | 6 of 120 | 6 | 110 of 120 | 0 of 120 | 873 and 727 |
| Svelte | 0 of 120 | — | 104 of 120 | 0 of 120 | 745 and 632 |
| Vue | 31 of 120 | 31 | 103 of 120 | 2 of 120 | 819 and 640 |
<!-- /generated -->

## Task by task

Each framework's difference from the five's average on that task. A single task rests on
eight runs a framework, so no line of this table is a result by itself. No one task carries
the result: with any one of them left out, Angular stays 15% to 21% above the average and
Svelte 9% to 13% below it.

<!-- generated:tasks -->
| Task | What it asks | Angular | React | Solid | Svelte | Vue |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| `t-day-takings` | make a page | +7.7% | +10.0% | +3.9% | −17.8% | −1.3% |
| `t-seat-plan` | make a page | +35.0% | −9.7% | −3.2% | −14.4% | −1.0% |
| `t-bill-split` | make a page | +93.7% | −20.9% | −14.4% | −16.2% | −9.0% |
| `t-quiz-round` | make a page | +27.8% | −16.7% | −11.0% | −12.3% | +20.4% |
| `t-member-table` | make a page | +22.9% | −9.4% | +0.7% | −7.4% | −3.7% |
| `t-packing-bags` | make a page | +30.7% | −10.5% | +12.2% | −16.1% | −9.2% |
| `t-parcel-lookup` | make a page | +38.3% | −8.0% | −2.9% | −11.8% | −8.2% |
| `t-habit-week` | make a page | +15.6% | −11.3% | +17.4% | −8.3% | −9.3% |
| `t-department-discount` | change a page | +4.2% | −4.6% | −3.7% | −15.3% | +23.5% |
| `t-book-search` | change a page | +2.1% | −2.8% | +3.9% | −14.0% | +12.8% |
| `t-week-board` | change a page | +5.8% | −2.2% | −1.4% | −4.7% | +2.9% |
| `t-stock-room` | change a page | +22.3% | −4.8% | −3.2% | −19.5% | +10.3% |
| `t-contact-edit` | change a page | +15.3% | +1.0% | +5.4% | −16.0% | −3.0% |
| `t-playlist-order` | change a page | −7.0% | −11.1% | −6.8% | −12.3% | +48.1% |
| `t-album-choose` | change a page | −0.6% | −8.0% | −3.7% | +30.8% | −13.2% |
<!-- /generated -->

Two lines are worth a note. Angular's 94% on `t-bill-split` is mostly the one run named in
point 1, and is 38% without it. Svelte's 31% on `t-album-choose` is the unclear wording of
point 5, and is 1% where those runs are cut at their first submission.

## The scores on the nine axes

1.1 did not measure them again. It keeps those of version 1.0, AOI@2026-12, with the faults
that have been found in them since. `docs/AOI-1.0-publication.md` gives both, and says why
its table is not a ranking. A score there and an effort here are different quantities, and
neither enters the other.

## The runs, and working the result out again

The set holds the trace of each run, the files of every submission, the tasks in both
wordings, and the starting projects. `node verify-effort.mjs` works the comparison out from the
traces alone and compares it with the record.

- The runs were made at two commits of the index repository, 460 at `77f53d99a02f` and 540 at
  `890552e21c19`. The second holds the repaired tool. No task, check, wording or limit
  differs between them. `corpus/effort-1.1-set.json` gives the full identifiers.
- They carry no version stamp, since nothing they ran under was frozen for them. Their traces
  still name the index version `AOI@2026-12`, which is the harness's label and is wrong for
  them: they are no part of that measurement.
- Before them came 94 runs that tried the tasks and the tools. Their traces are in the set
  and enter no figure here.
- **Withheld are the checks that decide whether a submission is right**, so that no model is
  trained on them, and a third wording of each task, which no run has used. Each trace holds
  the verdict of every check. The checks of 1.0's ten tasks are the exception: they have been
  readable in the index repository since the summer of 2026. The comparison does not use
  those tasks.
