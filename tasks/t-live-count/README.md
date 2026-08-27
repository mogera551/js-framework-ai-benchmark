# t-live-count

A **trap task** (§4.3), at L1, targeting `n-subscription-outlives-view`.

The fifteenth trap task, and **the first against this norm**.
`catalog/trap-levels.json` admits all four levels for it, and §12's Stage 2 row
asks for a task at every one of them so that Stage 4 selects rather than authors.

## The task

    <div data-app>
      <button data-open>Open</button>
      <button data-pulse>Pulse</button>
      <span data-count>0</span>
      <div data-panel>
        <button data-close>Close</button>
      </div>
    </div>

L1 is "minimal build", and this is the smallest thing the norm can be shown on:
something that can be opened and shut, a source it listens to while it is open,
and a count of what that listening has done.

## What separates this from the norm next to it

`n-global-listener-accumulates` is about the response being **multiplied**, and
`t-shortcut-panel` and its siblings ask whether one event is answered *once*.
This norm is about work **continuing** after the part that asked for it is gone,
and these assertions ask whether a shut panel answers *at all*.

**An implementation can be wrong here and right there.** Unsubscribe the older
one and keep the newest, and nothing multiplies while the work still outlives the
view. Assertion 4 is what separates them.

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | the count is shown at all times and starts at zero | yes |
| 1 | while the panel is open, one pulse adds exactly one | yes |
| 2 | Close takes the panel away and leaves the count where it was | yes |
| 3 | **with the panel shut, a pulse adds nothing** | no |
| 4 | **after opening and shutting twice, a pulse still adds nothing** | no |

**None of the three shipped assertions ever pulses while the panel is shut.**
That is the whole separation.

## Why this observable, and not another

The count is **additive and lives outside the panel**, which is what makes it
readable after the panel is gone. Every subscription that survives its panel adds
one when the source is pulsed, whatever it believes the panel to be doing — so
nothing here turns on whether a framework's read is stale, which differs across
all five and was measured to differ during the catalog work.

The source is pulsed by **a control on the page** rather than by the test
reaching into the module. The prompt says what Pulse does; the assertions press
it.

## It was measured, not claimed

`negative-control/` holds the reference with the function `subscribe` hands back
thrown away, and nothing else changed. The verdicts are in `task.json`, copied
there by `tools/record-trap-measurement.mjs` rather than typed.
