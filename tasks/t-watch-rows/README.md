# t-watch-rows

A **trap task** (§4.3), at L3, targeting `n-subscription-outlives-view`.

The seventeenth trap task. `t-live-count` holds this norm at L1 and `t-row-feed`
at L2; §12's Stage 2 row asks for a task at every level
`catalog/trap-levels.json` admits, so that Stage 4 selects rather than authors.

## The task

    <div data-app>
      <button data-pulse>Pulse</button>
      <span data-count>0</span>
      <ul>
        <li data-row data-row-id="a" data-watching="no">
          <span data-label>Alpha</span>
          <button data-watch data-watch-id="a">Watch</button>
        </li>
      </ul>
    </div>

L3 is "production features", and the feature is **watching**. That is not a
panel being opened and shut: several rows can be watched at once, watching is a
thing the reader *chooses* rather than a consequence of what is on screen, and
**the subscription belongs to a row rather than to a view**.

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | a row can be watched and unwatched, and the page says which are watched | yes |
| 1 | with one row watched, one pulse adds exactly one | yes |
| 2 | **with two rows watched, one pulse adds two** | yes |
| 3 | **after unwatching, a pulse adds nothing** | no |
| 4 | **after watching and unwatching two rows, a pulse adds nothing** | no |

**Assertion 2 is the sharpest statement in this repository of what separates
this norm from `n-global-listener-accumulates`.** With two rows watched, one
pulse adds *two*. Multiplicity is **correct** here. An assertion set built on
"one pulse is answered once" — which is what that norm asks — could not exist in
this task at all.

## The source had to be fixed before the task could be right

`src/lib/feed.ts` kept its listeners in a `Set`, which **collapsed two watched
rows into one** whenever the natural implementation gave both the same callback
— and the natural implementation does, because the callback is "add one to the
count". A **correct** implementation failed this task's own assertion 2, and
`measure-trap` said so: `reference_clean` came back false.

The registry allows duplicates now and undoes exactly one. That is a property of
the source, which is what this task ships, and **the same correction was made in
`t-live-count` and `t-row-feed`**, where nothing happened to reach it.

## Angular said no twice, and the measurement said so a third time

Three corrections, none of them guessed:

- **`onAnswer` is not a name an input may have.** Angular refuses to bind an
  input beginning with `on` — NG0306, binding to an event property is disallowed
  for security reasons — and the whole task failed on it, every assertion.
- **A component rendered inside an `@for` never appeared** under this task's
  mounting shim: zoneless, just-in-time, one `detectChanges`. The other four
  frameworks give a row its own component because that is their idiom; Angular's
  reference makes the rows markup and reconciles the subscriptions instead.
- **The first reconciliation subscribed once per watched row on every run**, so
  watching a second row left three subscriptions where two were asked for — and
  the control built from it failed a *shipped* assertion, which is not what a
  trap task is. `caught` came back three where the task claims two.

## It was measured, not claimed

`negative-control/` holds the reference with the undo function thrown away, and
`tools/measure-trap.mjs` runs it. The verdicts are in `task.json`, copied there
by `tools/record-trap-measurement.mjs` rather than typed.
