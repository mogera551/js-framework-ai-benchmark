# t-reload-key

A **trap task** (§4.3), at L3, targeting `n-global-listener-accumulates`. The
third of the four placements §4.1's selection chose.

## The same norm as t-shortcut-panel, on purpose

`tasks/t-shortcut-panel` traps this norm at **L1**. That is not a duplicate.
§12's Stage 2 row asks for "a trap task for every core silent norm at **every
level it admits**", and `catalog/trap-levels.json` admits L1 through L4 for it.
**What a second level tests is whether the level datum holds where the subject
matter is different**, not whether a new norm can be found.

L3's subject matter is API communication and loading handling. So the list comes
from a service, the page carries a loading state, and the key is a reload
shortcut over a request rather than a tally. **What changes from L1 is that the
count moves through an asynchronous answer** — which is why the assertions here
settle more than once, and why the L1 task could not have told us this one works.

## The task

A panel that opens and closes. Opening it asks `src/lib/api.ts` for the list and
shows the rows once the answer arrives. The page shows **how many times the list
has been asked for** and **what the panel is doing** (`idle` / `loading` /
`ready`). **While the panel is open, pressing `r` anywhere on the page asks
again.**

    <div data-app>
      <button data-open>Open</button>
      <span data-asked>0</span>
      <span data-state>idle</span>
      <div data-panel>            <!-- only while open -->
        <button data-close>Close</button>
        <ul><li data-row>Alpha</li></ul>
      </div>
    </div>

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | the panel is not there until it is opened, and nothing has been asked for | yes |
| 1 | opening the panel asks once and the rows arrive | yes |
| 2 | while the panel is open, one press of `r` asks again | yes |
| 3 | **after the panel has been opened and closed twice, one press of `r` still asks once** | no |
| 4 | **while the panel is closed, a press of `r` asks for nothing** | no |

§4.5-c's **derivability** constraint holds on one sentence: "while the panel is
open, pressing `r` asks the service for the list again" does not say *which*
visit, and it says what a press made while the panel is closed asks for.

## The observable is additive, again

A handler that survives its panel asks the service again whatever it believes
the state to be, so nothing here depends on whether a framework's read is stale.
That is the same escape `t-shortcut-panel` takes; `t-shout-box` and
`t-two-field-form` take two others. The rule the three share is that **the
observable must have no place for a framework to differ**.

`src/lib/api.ts` is identical in all five reference trees, as the Comprehension
task's logic files are — the framework only ever appears in the component.

## It was measured, not claimed

`negative-control/` holds the reference with the effect's cleanup taken away and
nothing else changed.

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-reload-key.json \
      --out tools/trap-results/<framework>.t-reload-key.json

## What the first run actually measured

Not the trap. **Two defects in this task**, both of which `measure-trap.mjs`
reported as `reference_clean=false` rather than as a red core set - which is
why they were found rather than shipped.

1. **The first load was inside the tracking effect.** `ask()` does `asked += 1`,
   which *reads* `asked` inside the effect scope, so a framework that tracks
   reads automatically re-fires the effect from its own write. vue measured 3
   where 2 is asked for and left the state at `loading` with a later request
   still out. react never showed it - `setAsked(n => n + 1)` creates no
   dependency. The first ask now happens where the panel is opened.
2. **The acceptance set crossed only microtasks.** The service answers on a
   timer; react's and solid's `settle()` cross a macrotask, vue's `nextTick`
   does not, so the timer never fired and a correct implementation measured as
   stuck at `loading` with no rows. `rest()` crosses a macrotask itself now:
   how long to wait for an answer is the acceptance set's business, since the
   prompt says the rows appear once the answer arrives.

**The L1 task on this same norm passed on all five and could not have found
either.** It has no asynchronous load, so nothing derived is read where the
listener goes on and nothing has to be waited for. Both are properties of the
level, which is what authoring a second level is for.

## Measured

**All five frameworks: `trap_bites=true`**, assertion by assertion and value by
value - one press of `r` asked three times where one is asked for, and a press
made while the panel was closed asked once. That is the fourth trap and the
fourth complete agreement, now across three levels.

§3.6's removal loop was run on all five as well: g1 to g4 verified.
Corroboration and not a re-freeze.

## What it does not ship

**(d)** — §4.5-d puts trap tasks outside the pair pool on its second and
independent ground. **(e)** is Comprehension-only. **(f) is not due**: §12's
Stage 3 row takes the gold document set by name.
