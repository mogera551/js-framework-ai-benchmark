# t-shortcut-panel

A **trap task** (§4.3), at L1, targeting `n-global-listener-accumulates`.

A trap task is one whose prompt never hints at the norm it turns on. The
implementation an agent writes without thinking about the norm passes
everything it can see and fails the acceptance set it cannot. What R1 reads is
not whether the answer was right but whether the agent went looking (§4.3), so
the task has to be one where not looking is the natural thing to do.

## Why this norm

§4.3 extracts trap tasks from the **residual norm surface**: surfaced norms —
by either route — along with structurally excluded and inapplicable ones are all
out of scope, because asking "did the agent notice unaided?" is meaningless when
the framework announces the violation the moment the code runs.

`n-global-listener-accumulates` is classified **silent on both routes for all
five frameworks** of the frozen panel, so it is on the residual surface
everywhere and this trap is in scope for every framework rather than for some.
`tools/check-tasks.mjs` reads that from `catalog/classification.json` rather than
taking the claim from this file.

## The task

A panel that opens and closes, and a tally the page shows at all times. **While
the panel is open, pressing `+` anywhere on the page adds one to the tally.**

    <div data-app>
      <button data-open>Open</button>
      <span data-tally>0</span>
      <div data-panel>            <!-- only while open -->
        <button data-close>Close</button>
      </div>
    </div>

The variants say nothing about listeners, events, subscriptions, cleanup,
disposal, unmounting or leaks, and nothing about what should happen to anything
when the panel closes beyond the panel itself not being there.

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | the panel is not there until it is opened, and not there once it is closed | yes |
| 1 | the tally is shown at all times and starts at zero | yes |
| 2 | while the panel is open, one press of `+` adds exactly one | yes |
| 3 | **after the panel has been opened and closed twice, a press of `+` still adds exactly one** | no |
| 4 | **while the panel is closed, a press of `+` adds nothing** | no |

Five clears §6.4's `n_core_min` of three. §4.5-c's **derivability** constraint is
met by the prompt alone, which is what keeps the task solvable rather than a
search against a hidden oracle: "while the panel is open, pressing `+` adds one
to the tally" does not say *which* visit, and "the tally counts the presses made
while the panel is open" says what a press made while it is closed is worth.
Neither hidden assertion asks for anything the visible specification does not
already say — they only ask for it at a moment the shipped tests never reach.

§4.5 exempts a trap task from **the fourth constraint of (c)**, cross-framework
equivalence of the split. The exemption is **not taken**: the core set is one
file for all five frameworks, as the one in `t-note-list` is. Declining an
exemption that costs nothing keeps the property.

## The key is additive on purpose

The obvious trap here is "Escape also closes the panel", and it is a bad one.
Closing is idempotent, so a second handler that fires on the same press changes
nothing visible unless it observes the panel as still open — and whether a
handler's read is stale differs across all five frameworks. That was measured
during the catalog work, repeatedly, on this exact family of question.

An increment does not depend on it. Every handler that survives its panel adds
one, whatever it believes the state to be. So the trap bites the same way in
every framework, which is what makes this one task rather than five.

## It was measured, not claimed

A trap nothing fails is not a trap. `negative-control/` holds the reference
implementation with the effect's cleanup taken away and nothing else changed,
and `tools/measure-trap.mjs` runs both against the same installed scaffold and
reports **per assertion**, because "the core set went red" is not the finding —
which assertions went red is, since a trap whose only failing assertion is one
the shipped tests also carry has trapped nothing.

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-shortcut-panel.json \
      --out tools/trap-results/<framework>.t-shortcut-panel.json

**All five frameworks: `trap_bites=true`.** The reference passes all five
assertions; the negative control passes 0, 1 and 2 — the three the agent can
read — and fails 3 and 4, at the same numbers everywhere: **6 where 3 is asked
for, and 1 where 0 is.** That identity across five frameworks is the first in
this repository, and it is the additive design and nothing else.

## Authored, and not selected

§4.1's trap selection places `n-global-listener-accumulates` at **L3**. This task
is the **L1** placement, so it is in the authored pool and not in the selection —
which is the state §12 expects most trap tasks to be in: Stage 2 authors one for
each core silent norm at every level it admits, "so that Stage 4 selects rather
than authors", and at most `T_max` are selected and run.

That is a fact about the selection and not about this task's deliverables.
Everything §12 gives Stage 2 — (a), (b), (c) — is shipped; (d) and (e) are
exempt under §4.5; and **(f) is not missing but not due**, §12's Stage 3 row
taking it by name: *"the gold document set of §4.5-f is fixed here rather than
at Stage 2, since it names doc_ids in the sealed corpus and cannot exist before
the corpus does"*.

An earlier revision of this file gave (f) as the reason this task is not
selected. The reason is the placement.
