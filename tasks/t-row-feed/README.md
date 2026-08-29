# t-row-feed

A **trap task** (§4.3), at L2, targeting `n-subscription-outlives-view`.

The sixteenth trap task. `t-live-count` traps this norm at L1;
`catalog/trap-levels.json` admits all four levels, and §12's Stage 2 row asks
for a task at every one of them so that Stage 4 selects rather than authors.

## The task

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <button data-pulse>Pulse</button>
      <ul>
        <li data-row><button data-pick>Apple</button></li>
      </ul>
      <span data-count>0</span>
      <div data-detail>
        <span data-name>Apple</span>
        <button data-close>Close</button>
      </div>
    </div>

L2 is "standard CRUD", and **what ends a subscription here is not a control
called Close — it is picking a different row.** The detail for the row that was
picked before is gone, and so is the reason its subscription existed, and
nothing that looks like a close happened.

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | the detail is not there until a row is picked, and goes when it is closed | yes |
| 1 | while a row is picked, one pulse adds exactly one | yes |
| 2 | Close takes the detail away and leaves the count where it was | yes |
| 3 | **with no row picked, a pulse adds nothing** | no |
| 4 | **after picking two rows and closing, a pulse adds nothing** | no |

**Assertion 4 is what separates this norm from the one next to it.** An
implementation that unsubscribes the row it is *leaving* but not the one before
it multiplies nothing — one pulse is still answered once while a row is picked,
which is all `n-global-listener-accumulates` asks — and still has work outliving
the view.

## A control that would not have bitten

The first version of the negative control came from `t-row-shortcut`: register
on pick, unsubscribe on Close. Against a **subscription** that control **passes
assertion 3** — pick, close, pulse — because Close really does undo the one
subscription there is. The natural mistake for a subscription is the one
`t-live-count`'s control makes: throw away the function `subscribe` hands back.
Both held-back assertions bite that, and it is one mistake rather than a
contrived one.

That was found by reading the assertions against the control rather than by
running them — which is the cheaper of the two ways and the rarer one.

## It was measured, not claimed

`negative-control/` holds it and `tools/measure-trap.mjs` runs it. The verdicts
are in `task.json`, copied there by `tools/record-trap-measurement.mjs` rather
than typed.
