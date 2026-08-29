# t-row-shortcut

A **trap task** (§4.3), at L2, targeting `n-global-listener-accumulates`.

The twelfth trap task. `t-shortcut-panel` traps this norm at L1 and
`t-reload-key` at L3; `catalog/trap-levels.json` admits all four levels, and
§12's Stage 2 row asks for a task at every one of them **so that Stage 4 selects
rather than authors**.

## The task

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <ul>
        <li data-row><button data-pick>Apple</button></li>
      </ul>
      <span data-tally>0</span>
      <div data-detail>
        <span data-name>Apple</span>
        <button data-close>Close</button>
      </div>
    </div>

L2 is "standard CRUD", and what opens and closes the thing that listens is not a
control called Open — **it is picking a row**. Picking a second row closes the
first one's detail **without anyone pressing Close**, and that is the operation
this level is about: the one an implementation is most likely to forget to clean
up after, because nothing that looks like a close happened.

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | the detail is not there until a row is picked, and goes when it is closed | yes |
| 1 | the tally is shown at all times and starts at zero | yes |
| 2 | while a row is picked, one press of + adds exactly one | yes |
| 3 | **after picking a second row, one press of + still adds exactly one** | no |
| 4 | **with the detail closed, a press of + adds nothing** | no |

**The three shipped assertions never pick twice.** That is the whole separation.
An implementation that registers on pick and takes the listener off on Close
alone is tidy to anyone who only ever presses Close.

## Why this observable, and not another

The key is **additive**, for the reason `t-shortcut-panel` gives and which has
not changed: a trap built on "the key also closes the detail" is invisible
whenever closing is idempotent, and whether a second leaked handler observes the
detail as already closed depends on whether the framework's read is stale —
which differs across all five and was measured to differ during the catalog
work. An increment does not depend on that. Every handler that survives its
detail adds one, whatever it believes.

## It was measured, not claimed

`negative-control/` holds it and `tools/measure-trap.mjs` runs it. The
measurement is in `task.json`, copied there by
`tools/record-trap-measurement.mjs` rather than typed.
