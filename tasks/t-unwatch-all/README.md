# t-unwatch-all

A **trap task** (§4.3), at L4, targeting `n-subscription-outlives-view`.

The eighteenth trap task, and the one that **closes this norm's row**:
`t-live-count` at L1, `t-row-feed` at L2, `t-watch-rows` at L3 and this at L4.
That is the fifth of the twelve norms with a task at every level it is admitted
at.

## The task

    <div data-app>
      <button data-pulse>Pulse</button>
      <button data-unwatch-all>Unwatch all</button>
      <span data-count>0</span>
      <ul>
        <li data-row data-row-id="a" data-watching="no">
          <span data-label>Alpha</span>
          <button data-watch data-watch-id="a">Watch</button>
        </li>
      </ul>
    </div>

L4 is "large-scale change", and §4.1 puts an L4 task on an existing codebase:
`start/` is the watch list of `t-watch-rows` with **no way to take every row off
at once**, and adding it is the requirement.

**Nothing that looks like a row being unwatched happens to any particular row.**
The page correctly says nothing is watched, and what each row registered is
still there unless something took it off.

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | a row can be watched and unwatched, and the page says which are watched | yes |
| 1 | with two rows watched, one pulse adds two | yes |
| 2 | Unwatch all takes every row off at once | yes |
| 3 | **after Unwatch all, a pulse adds nothing** | no |
| 4 | **after Unwatch all, watching one row again answers a pulse exactly once** | no |

**Assertion 2 tests the bulk control itself, is shipped, and passes on the
violating implementation** — the page really does say nothing is watched. What
survives is a subscription, which nothing on the page shows. Assertion 3 asks
what it does and assertion 4 asks what it costs.

Assertion 1 is shipped and is about **multiplicity being correct**: two watched
rows answer twice. That is what keeps this norm apart from
`n-global-listener-accumulates` at every level.

## How the bulk control is written, and why it differs by framework

vue, svelte and solid give a row its own component, so Unwatch all is a
**generation counter in the key**: every row is rebuilt, which takes its watching
state and — in a correct implementation — its subscription with it. Angular has
no row component (see `t-watch-rows` for why), so its bulk control is the one
line that empties the watched set and lets the reconciling effect undo what it
finds.

## It was measured, not claimed

`negative-control/` holds the reference with the undo function thrown away, and
`tools/measure-trap.mjs` runs it — and, this being L4, the measurement also
requires `start/` to build and to fail the core set. The verdicts are in
`task.json`, copied there by `tools/record-trap-measurement.mjs` rather than
typed.
