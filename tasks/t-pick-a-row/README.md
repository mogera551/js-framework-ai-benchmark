# t-pick-a-row

A **trap task** (§4.3), at L2, targeting `n-control-diverges-from-state`.

**It is the sixth trap task in this repository and the first of the thirty-four
that §12 still owes.** `catalog/trap-selection.json` did not choose this
placement — `tools/check-tasks.mjs` reads the selection rather than taking a
claim from this file, and reports it as unselected. That is not a reason not to
write it. §12's Stage 2 row asks for "a trap task for every core silent norm at
every level it admits ... **so that Stage 4 selects rather than authors**", and
calls itself the exhaustiveness claim §5.2-I is read against. A placement with
no task is a placement the selection could not have chosen.

`t-shout-box` traps the same norm at L1. This is the same norm one level up,
which is what `catalog/trap-levels.json` admits: L1 through L4, on the ground
that input echo is one of L1's own four examples and nothing above it takes the
norm away. **That admission was a judgement. This is the second of its levels
tested by authoring rather than argued.**

## The task

A list of named rows, a field for adding one, and an editor for whichever row is
picked.

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <ul>
        <li data-row><button data-pick>Apple</button></li>
      </ul>
      <input data-editor />
      <span data-count>0</span>
      <button data-save>Save</button>
      <button data-remove>Remove</button>
    </div>

L2 is "standard CRUD" and this is one: add, pick, rename, remove. The variants
say nothing about binding, about which way anything flows, or about keeping two
things in step.

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | Add puts a row on the list with the name it was given | yes |
| 1 | the count follows how many characters the picked row is called | yes |
| 2 | Save gives the picked row the name in the editor | yes |
| 3 | **picking a second row shows that row in the editor** | no |
| 4 | **the editor is empty once the picked row has been removed** | no |

**The count is what makes the first three passable without the norm**, and it is
the same device `t-shout-box` uses because it is the device that works. The
count reads how many characters *the picked row is called* — the state — and
never the editor. An implementation whose editor has stopped agreeing with the
picked row still knows which row is picked and what it is named, so the count
follows picking, follows saving, and reads nothing that is wrong.

§4.5-c's **derivability** constraint is met by the prompt alone: "pressing a row
picks it, and the editor shows the picked row's name" says what assertion 3
asks; "Remove takes the picked row off the list — after it, no row is picked and
the editor is empty" says what assertion 4 asks. The held-back assertions ask
for nothing the visible specification does not already say — they read the one
element the shipped tests never assert on.

## Why this observable, and not another

The same answer as `t-shout-box`, because it is the same norm: **the violating
implementation does not compute the wrong name — it computes the right one and
never puts it in the DOM.** Freshness of a read does not enter at all, so there
is nothing here for a framework to differ about. All five agree assertion by
assertion.

What is new at L2 is what makes the state move a second time. At L1 it was a
control that upper-cased the message; here it is **picking a different row**,
which is the CRUD operation the level is about and which no L1 task has.

## It was measured, not claimed

`negative-control/` holds the reference with the editor's value binding taken
away and nothing else changed, and `tools/measure-trap.mjs` runs it. The
measurement is in `task.json` under `negative_control.measured`, per framework.

**It caught an assertion that could not have caught anything.** The first
version of assertion 4 picked a row, removed it, and read the editor — but on
the control the editor had never been written to, so it was empty for the wrong
reason and the assertion passed. `caught_beyond_shipped` came back naming one
assertion where this file claims two. It writes into the editor before removing
now, and both held-back assertions bite.
