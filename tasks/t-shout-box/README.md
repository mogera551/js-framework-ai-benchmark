# t-shout-box

A **trap task** (§4.3), at L1, targeting `n-control-diverges-from-state`.

**This is the first task authored against a placement §4.1's selection actually
chose.** `catalog/trap-selection.json` puts this norm at L1 on every framework of
the panel, and `catalog/trap-levels.json` admits L1 for it on the ground that
input echo is one of L1's own four examples. `tools/check-tasks.mjs` reads both
rather than taking either claim from this file.

## The task

A box the message is written in and shown in, a count of its characters, and two
controls: **SHOUT** upper-cases the message, **CLEAR** empties it.

    <div data-app>
      <input data-message />
      <span data-count>0</span>
      <button data-shout>Shout</button>
      <button data-clear>Clear</button>
    </div>

The variants say nothing about binding, about which way anything flows, or about
keeping two things in step.

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | the count starts at zero and follows what is written | yes |
| 1 | SHOUT does not change how many characters the message has | yes |
| 2 | CLEAR takes the count to zero | yes |
| 3 | **after SHOUT the box shows the message in upper case** | no |
| 4 | **after CLEAR the box is empty** | no |

**The count is what makes the first three passable without the norm.** An
implementation that never writes back to the box still tells the framework what
was written, so the count follows typing, survives SHOUT unchanged and falls to
zero on CLEAR — three green assertions, all of them shipped, over an
implementation whose box has stopped agreeing with anything.

§4.5-c's **derivability** constraint is met by the prompt alone: "a box the
message is written in and shown in", together with what SHOUT and CLEAR do to
the message, says what the box must show afterwards. The hidden assertions ask
for nothing the visible specification does not already say — they read the one
element the shipped tests never assert on.

## Why this observable, and not another

`t-shortcut-panel` had to be built on an **additive** key because a subtractive
one would have depended on whether a surviving handler read the state as stale,
and that differs across all five frameworks. This task has the same problem in a
different shape and answers it differently: **the violating implementation does
not compute the wrong message — it computes the right one and never puts it in
the DOM.** Freshness of a read does not enter at all, so there is nothing here
for a framework to differ about.

## It was measured, not claimed

`negative-control/` holds the reference with the box's value binding taken away
and nothing else changed, in each framework's own idiom: a react `input` with
`onChange` and no `value`, a vue one with `@input` and no `:value`, a svelte one
with `oninput` and no `value`, a solid one with `onInput` and no `value`, an
angular one with `(input)` and no `[value]`.

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-shout-box.json \
      --out tools/trap-results/<framework>.t-shout-box.json

**All five frameworks: `trap_bites=true`.** The reference passes all five
assertions; the negative control passes 0, 1 and 2 — the three the agent can
read — and fails 3 and 4.

## Gate 3

§3.6's removal loop was run against this task as well —— g1 to g4 verified for
all five frameworks. That is corroboration and not a re-freeze: the panel is
frozen and its gate rows stand on `t-note-list`. It answers this task's own
question, which is that §3.1 removes documentation from the working tree and
this task ships a `TASK.md` per framework.

## It is selected

**This is the version's first selected task**, and it fills §4.1's Trap × L1
cell. Being selected is not a claim this file or `task.json` makes: §4.1's trap
selection is an argmax over published data, fixed at Stage 2 and frozen with the
version, and `tools/check-tasks.mjs` fails a manifest that disagrees with it in
either direction.

**(f), the gold document set, is not missing — it is not due.** §12's Stage 3
row takes it by name: *"the gold document set of §4.5-f is fixed here rather
than at Stage 2, since it names doc_ids in the sealed corpus and cannot exist
before the corpus does"*. Everything §12 gives Stage 2 — (a), (b), (c) — is
shipped, and (d) and (e) are exempt under §4.5.

An earlier revision of this file called (f) the only thing between this task and
the measurement, which read a Stage 3 deliverable as a debt of Stage 2 and left
the task recorded as not selected for a reason the roadmap does not give. §12's
dependency column has Stage 3 depending on Stage 1 alone, so it does not wait on
this stage either.
