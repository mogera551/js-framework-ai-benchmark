# t-rebuild-list

A **trap task** (§4.3), at L4, targeting `n-global-listener-accumulates`.

The thirteenth trap task, and the one that **closes this norm's row**:
`t-shortcut-panel` at L1, `t-row-shortcut` at L2, `t-reload-key` at L3 and this
at L4. That is the third of the twelve norms with a task at every level
`catalog/trap-levels.json` admits for it.

## The task

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <button data-rebuild>Rebuild</button>
      <ul>
        <li data-row><button data-pick>Apple</button></li>
      </ul>
      <span data-tally>0</span>
      <div data-detail>
        <span data-name>Apple</span>
        <button data-close>Close</button>
      </div>
    </div>

L4 is "large-scale change", and §4.1 puts an L4 task on an existing codebase:
`start/` holds the list and its detail area with **no Rebuild**, and adding it is
the requirement.

**Rebuild throws every row away and puts fresh ones in their place in one
press.** Nothing that looks like a close happens, nothing is picked afterwards,
and what the detail area registered is still there unless something took it off.
That is the level's shape: **the bigger the operation, the further the cleanup is
from the code that does it.**

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | the detail is not there until a row is picked, and goes when it is closed | yes |
| 1 | while a row is picked, one press of + adds exactly one | yes |
| 2 | Rebuild puts a fresh copy of every row in place and leaves nothing picked | yes |
| 3 | **after Rebuild, a press of + adds nothing** | no |
| 4 | **after Rebuild and picking again, one press of + adds exactly one** | no |

**Assertion 2 tests Rebuild itself, is shipped, and passes on the violating
implementation.** Every row really is replaced and nothing really is picked. What
survives is a listener, which nothing on the page shows. Assertion 3 asks what
that listener does and assertion 4 asks what it costs.

## Why this observable, and not another

The key is **additive**, for the reason `t-shortcut-panel` gives: an increment
does not depend on whether a leaked handler reads the detail as already closed,
and that reading differs across all five frameworks.

## It was measured, not claimed

`negative-control/` holds it and `tools/measure-trap.mjs` runs it — and, this
being L4, the measurement also requires `start/` to build and to fail the core
set. The verdicts are in `task.json`, copied there by
`tools/record-trap-measurement.mjs` rather than typed.
