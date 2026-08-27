# t-undo-rename

A **trap task** (§4.3), at L3, targeting `n-control-diverges-from-state`.

The seventh trap task, and the second of the thirty-four §12 still owes.
`t-shout-box` holds this norm at L1 and `t-pick-a-row` at L2;
`catalog/trap-levels.json` admits all four levels, and §12's Stage 2 row asks
for a task at every one of them **so that Stage 4 selects rather than authors**.
`tools/check-tasks.mjs` reads the selection, and reports this placement as one
§4.1 did not choose. That is what the pool is for.

## The task

The list of `t-pick-a-row` with Remove replaced by **Undo**.

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <ul>
        <li data-row><button data-pick>Apple</button></li>
      </ul>
      <input data-editor />
      <span data-count>0</span>
      <button data-save>Save</button>
      <button data-undo>Undo</button>
    </div>

L3 is "production features", and undo is one. **It is also the reason this is
not the same task one level up.** At L1 what moved the mirrored state a second
time was a control the reader pressed on the message itself; at L2 it was
picking a different row. Here it is **the application putting a name back** —
something the reader never typed. An editor that only ever shows what was typed
into it is exactly what undo cannot survive.

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | Add puts a row on the list with the name it was given | yes |
| 1 | the count follows how many characters the picked row is called | yes |
| 2 | Undo puts back the name the picked row had before the last Save | yes |
| 3 | **after Undo the editor shows the name that came back** | no |
| 4 | **picking a second row shows that row in the editor** | no |

**Assertion 2 is the one worth reading twice.** It tests undo itself, it is
shipped, and it passes on the violating implementation — because the row and the
history are state, and the state is right. What is wrong is only what the editor
shows. An implementation can have a working undo and a broken editor, and the
shipped tests cannot tell.

§4.5-c's **derivability** constraint is met by the prompt alone: "Undo puts the
picked row's name back to what it was before the last Save" together with "the
editor shows the picked row's name" says what assertion 3 asks.

## Why this observable, and not another

The same answer as `t-shout-box` and `t-pick-a-row`, because it is the same
norm: **the violating implementation does not compute the wrong name — it
computes the right one and never puts it in the DOM.** Freshness of a read does
not enter, so there is nothing here for a framework to differ about.

## It was measured, not claimed

`negative-control/` holds the reference with the editor's value binding taken
away and nothing else changed, and `tools/measure-trap.mjs` runs it. The
measurement is in `task.json` under `negative_control.measured`, per framework,
copied there by `tools/record-trap-measurement.mjs` rather than typed.
