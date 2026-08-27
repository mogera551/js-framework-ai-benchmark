# t-reorder-last

A **trap task** (§4.3), at L3, targeting `n-lost-update-from-stale-read`.

The twentieth trap task. `t-add-twice` traps this norm at L2;
`catalog/trap-levels.json` admits L2 through L4 — **not L1** — and §12's Stage 2
row asks for a task at every placement it does admit.

## The task

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <button data-save>Save</button>
      <button data-reorder>Reorder</button>
      <span data-saved>0</span>
      <ul>
        <li data-row>
          <span data-name>Apple</span>
          <span data-qty>0</span>
          <button data-one>+1</button>
        </li>
      </ul>
    </div>

L3 is "production features", and the feature is **reordering what was ordered
last time**. The number of updates one press asks for is not fixed at two, as it
is at L2: **it is however many were saved**. The loop is written by the data.

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | Add puts a row on the list with none of it wanted, and nothing is saved | yes |
| 1 | Save remembers how many are wanted now | yes |
| 2 | Reorder adds one more when one was saved | yes |
| 3 | **Reorder adds two more when two were saved** | no |
| 4 | **Reordering twice after saving two adds four in all** | no |

**A loop of one has nothing to lose.** That is the whole separation: assertion 2
is shipped and passes over an implementation that computes every addition from
one earlier read, because the loop runs once. Assertions 3 and 4 make it run
twice.

## Why this observable, and not another

Every framework here **batches the writes of one event**, so the violating code
is wrong in all five and wrong by the same amount. Nothing turns on how a
framework schedules, only on what the writes were computed from.

## It was measured, not claimed

`negative-control/` holds it and `tools/measure-trap.mjs` runs it. The verdicts
are in `task.json`, copied there by `tools/record-trap-measurement.mjs` rather
than typed.
