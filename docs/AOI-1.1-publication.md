# AOI 1.1 — publication

AOI measures how well AI coding agents work with five JavaScript frameworks: Angular,
React, Solid, Svelte and Vue. Version 1.1, adopted on 2026-12-25, asks one
question. **Does the framework change how much an agent has to write before its work is
right?**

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

**Effort** is the number of output tokens a model wrote in a run, its reasoning included: all
it wrote up to the first submission that passed every check, and the short closing message
after it. The table gives each framework's difference from the average of the five, a
geometric mean, over 15 tasks. Fewer is better. The median is over the framework's 120 runs.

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
documentation. A run passed when a submission met every one of 6 to 15 checks. Two to four of
them came with the task as tests the agent could run, and it never saw the rest.

- **The agent** is a plain loop over the provider's API, not a coding product such as Claude
  Code. Both models ran with adaptive thinking at the API's effort setting "high". A run may
  submit ten times, and 575 of the comparison's 600 passed the first time.
- **The frameworks** were Angular 20.3.29, React 19.2.8, Solid 1.9.15, Svelte 5.56.10 and Vue
  3.5.41. Each project is what the framework's own tool creates, Angular's with `--zoneless`
  and Svelte's with SvelteKit. Vitest and happy-dom were added to all five for the tests.
- **The documentation was hardly used.** 26 of the 600 runs searched it, so the result rests
  on what the models already know of each framework.
- **The comparison: 600 runs.** 15 tasks that version 1.0 did not run, 8 that make a page and
  7 that change one, in two wordings, twice each.
- **Beside it: 200 runs** on ten tasks of version 1.0, and **200 runs** that make one page and
  change it four times.

**All 1,000 runs ended right.** Success was not expected to tell the frameworks apart: in a
trial of three of the tasks, 57 of 60 runs passed at the first submission. Effort was chosen
instead before any of these runs, after the runs of version 1.0 had shown a difference in it,
with Angular's 15% above the average. That is why the comparison reads new tasks alone.

The question, the measure, the test and what the result could say were fixed before the
runs. Points 1 and 2 under "How far it can be trusted" say where what was done differs from
what was written.

## The pairs that differ

Four of the ten pairs differ by the registered rule. The other six are not said to be equal:
with 15 tasks their difference cannot be told from chance.

<!-- generated:pairs -->
| Pair | Difference | 95% interval | p, adjusted for ten pairs | Without the five runs of the repaired fault | Without the closing message |
| --- | ---: | ---: | ---: | ---: | ---: |
| Angular wrote more than Svelte | +33.6% | +16.8% to +53.0% | 0.004 | 0.002 | 0.003 |
| Angular wrote more than React | +28.7% | +13.0% to +46.5% | 0.009 | 0.002 | 0.008 |
| React wrote less than Solid | −6.8% | −11.1% to −2.4% | 0.045 | 0.039 | 0.029 |
| Angular wrote more than Solid | +19.9% | +6.1% to +35.4% | 0.046 | 0.015 | 0.045 |
<!-- /generated -->

The intervals are for one pair at a time, and the p values are adjusted for looking at ten.

**Angular against Svelte and against React are the firm ones.** They hold at each model by
itself and with any one task left out. The two pairs with Solid are close to the line of 0.05:
each is named at one model alone and not at the other, and each is lost in 9 of the 15
readings that leave one task out.

## How far it can be trusted

1. **A fault was repaired part of the way through.** For the first 460 runs, all of them the
   comparison's, the tool that runs the tests told the agent which tests had failed and not
   why. In five of those runs the agent's own code had failed a test, and it searched for the
   reason blind. One Angular run wrote 105,000 tokens on a task that took the same model 2,000
   to 4,000 in every other run. The runs were stopped, the tool was repaired, and the rest were
   made with it. No run was made again.
2. **The closing message is counted, and the registered words leave it out.** When a
   submission passes, the model is told so and writes one last message, of about 440 tokens.
   The words that were registered end the effort at the submission that passed. The program
   registered with them counts the message, which is 10% of all effort. This was found after
   the result was known. Without the message the same four pairs differ and so does a fifth:
   Svelte wrote less than Solid (p 0.047). **This page names a pair only where it holds with
   and without the five runs of point 1, and with and without the message**, so it does not
   claim the fifth.
3. **Calls whose file write was refused are left out, as registered.** The harness refused a
   write whose argument had the wrong form, and the model sent it again. That happened in 27
   of the 600 runs, 17 of them Vue's. With those calls counted Vue stands 8.4% above the
   average, the four pairs still differ, and so do two more: React and Svelte each wrote less
   than Vue.
4. **It is about small pages and two models of one maker.** It does not say what happens in a
   large application, on harder work, or with another model.
5. **It does not say why.** A framework is compared as its own project template sets it up,
   and the templates differ. Vue's turns on a compiler rule that questions every array
   access, and none of the others does. In 31 of Vue's 120 runs the first build failed, and
   in 26 of those the compiler said that a value might be undefined. Svelte's build does not
   check types. Angular's template alone comes with a test of its starting page, and agents
   wrote that test again in 36 of the 64 runs that made a page.
6. **Angular's agents were given most of the hints.** A run that reads for ten steps without
   changing anything is given one. That happened in 21 of the 600 runs, 19 of them Angular's.
   Without the runs given a hint the four pairs still differ, on the 12 tasks that can then
   be compared.
7. **Three wordings were unclear.** In 11 of the 600 runs the first submission did what a user
   would want and failed a check all the same, because the task's text could be read in two
   ways: about where an element stands on the page, or whether it must be there while it is
   empty. Five of the 11 were Svelte's and none was Vue's. That is a fault of the tasks. The
   runs count as they were made.
8. **The tasks, the checks, the tools and this page were written with Claude**, which comes
   from the maker of the two models compared. Three of the 15 tasks were first written with
   Claude Opus 5.5, which is itself one of the two. The other twelve were written with Claude
   Opus 5.6, and so were this page and the program that reads the result. Whether that favours
   one framework over another was not measured.
9. **The author of the tasks knew 1.0's figures**, in which Angular's runs were also the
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
| Tokens with the refused writes in | 15 | +16.3% | −9.5% | −2.8% | −9.9% | +8.4% | 8.40 | 0.0001 |
<!-- /generated -->

"Refused writes" are those of point 3. The two kinds of task were registered to be shown
without a test.

These were read after the result was known, to see how far it leans on what was found.

<!-- generated:after -->
| Reading | Angular | React | Solid | Svelte | Vue | F | p |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Without the closing message | +21.3% | −8.4% | −0.3% | −12.5% | +3.3% | 9.60 | 0.0001 |
| Without the closing message and the five runs of the repaired fault | +18.2% | −7.3% | +0.9% | −12.1% | +2.9% | 9.76 | 0.0001 |
| The 8 tasks that make a page | +32.0% | −9.9% | −0.2% | −13.1% | −3.1% | 14.01 | 0.0001 |
| The 7 tasks that change one | +5.6% | −4.7% | −1.5% | −8.5% | +10.2% | 2.30 | 0.085 |
| The eleven runs with an unclear wording, cut at their first submission | +18.9% | −7.4% | +0.1% | −13.1% | +4.4% | 13.15 | 0.0001 |
| Less the test files a run wrote | +17.8% | −7.3% | −0.5% | −10.7% | +3.2% | 9.12 | 0.0001 |
| Dollars in place of tokens | +38.8% | −11.3% | −16.0% | −8.3% | +5.5% | 13.89 | 0.0001 |
<!-- /generated -->

**Angular's extra effort is in making a page.** On the seven tasks that change one, the five
frameworks are not told apart.

The dollars are what the runs cost, tokens read included. Angular's agents opened more files,
6.9 a run against 3.9 to 5.4, and its median run read 51,000 tokens against 20,000 to 30,000.
In dollars Solid's runs cost least and React's come second, so "React wrote less than Solid"
is not true of the cost.

## Changing the same page four times

Does a change take more as the page grows, and more in some frameworks? In this one series,
where stage 1 makes the page and stages 2 to 5 change it, the growth does differ between them
(F 8.25, p 0.0002). Svelte began with the fewest tokens, and its later changes grew longer
than the others'. Vue's grew shorter against them, partly because its third stage was long.
Read without the closing message the growth differs in the same way (F 8.32, p 0.0001).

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

**This is one page and one series of four changes**, made eight times in each framework. It
does not show that Svelte's changes grow longer in general.

## Two more questions

**Is less boilerplate associated with less effort?** Weakly here: the rank correlation is
0.39 over ten points, a framework at a model each. The code in the final page is part of the
effort, so the two are not independent. The boilerplate count is the number of tokens in the
source files of a page an agent made: the median run's, averaged over the tasks' levels.

**Do compiler messages let an agent repair its own work?** This cannot say. In 43 runs the
first build failed with messages, and all 43 were put right with no hint. But every other run
came right in the end as well.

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
eight runs a framework, so no line of this table is a result by itself. With any one task
left out, Angular stays 15% to 21% above the average and Svelte 10% to 13% below it.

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
point 7, and is gone where those runs are cut at their first submission.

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
- **Withheld are the checks the agent was not given**, so that no model is trained on them,
  and a third wording of each task, which no run has used. Each trace holds the verdict of
  every check. The checks of 1.0's ten tasks are the exception: they have been
  readable in the index repository since the summer of 2026. The comparison does not use
  those tasks.
