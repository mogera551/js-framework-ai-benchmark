# t-prefix-all

A **trap task** (§4.3), at L4, targeting `n-control-diverges-from-state`.

The eighth trap task, and the one that **closes this norm's row**:
`catalog/trap-levels.json` admits L1 through L4 for it, and `t-shout-box`,
`t-pick-a-row`, `t-undo-rename` and this hold one each. §12's Stage 2 row asks
for a task at every admitted placement so that Stage 4 selects rather than
authors; for this norm, it now has one everywhere it could look.

**Three of the four are placements §4.1's selection did not choose.** That is
the point of a pool.

## The task

The list of `t-undo-rename` with Undo replaced by **Prefix**, which puts `New `
in front of every row's name at once.

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <ul>
        <li data-row><button data-pick>Apple</button></li>
      </ul>
      <input data-editor />
      <span data-count>0</span>
      <button data-save>Save</button>
      <button data-prefix>Prefix</button>
    </div>

L4 is "large-scale change". What moves the mirrored state a second time is
neither a control the reader typed into (L1), nor picking a different row (L2),
nor a step back through one row's history (L3) — it is **an edit that touches
the whole list**, the picked row among them.

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | Add puts a row on the list with the name it was given | yes |
| 1 | the count follows how many characters the picked row is called | yes |
| 2 | Prefix puts New in front of every row on the list | yes |
| 3 | **after Prefix the editor shows the picked row under its new name** | no |
| 4 | **picking a second row shows that row in the editor** | no |

**Assertion 2 tests the large-scale change itself, is shipped, and passes on the
violating implementation** — every row really is renamed, and the count really
does follow the picked one through it. What is wrong is only what the editor
shows. The bigger the change, the more there is for a shipped test to be right
about while the one control that mirrors something has stopped agreeing.

## Why this observable, and not another

The same answer as the other three, because it is the same norm: **the violating
implementation does not compute the wrong name — it computes the right one and
never puts it in the DOM.** Freshness of a read does not enter, so there is
nothing here for a framework to differ about.

## It was measured, not claimed

`negative-control/` holds the reference with the editor's value binding taken
away and nothing else changed. The measurement is in `task.json` under
`negative_control.measured`, copied there by
`tools/record-trap-measurement.mjs` rather than typed.
