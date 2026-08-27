# t-double-all

A **trap task** (§4.3), at L4, targeting `n-lost-update-from-stale-read`.

The twenty-first trap task, and the one that **closes this norm's row**:
`t-add-twice` at L2, `t-reorder-last` at L3 and this at L4.
`catalog/trap-levels.json` does not admit L1 for this norm, so three is all of
them. That is the sixth of the twelve norms with a task at every level it is
admitted at.

## The task

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <button data-double>Double</button>
      <ul>
        <li data-row>
          <span data-name>Apple</span>
          <span data-qty>0</span>
          <button data-one>+1</button>
        </li>
      </ul>
    </div>

L4 is "large-scale change", and §4.1 puts an L4 task on an existing codebase:
`start/` is the list with its by-one control and **no way to double**.

**The loop is written by each row's own quantity.** That is what makes this the
level's shape rather than L3's: at L3 one saved number set the length for the
whole list, here **every row sets its own**. An implementation that computes each
addition from the quantity as it stood when the press began is right for a row
wanted once and wrong for every other row — **in the same press**.

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | Add puts a row on the list with none of it wanted yet | yes |
| 1 | the by-one control raises one row and leaves the other alone | yes |
| 2 | Double leaves a row wanted once wanted twice, and an empty row empty | yes |
| 3 | **Double leaves a row wanted twice wanted four times** | no |
| 4 | **Doubling twice leaves a row wanted twice wanted eight times** | no |

**Assertion 2 tests the bulk control itself, is shipped, and passes over the
violating implementation** — a loop of one has nothing to lose, and a loop of
none does not run.

## It was measured, not claimed

`negative-control/` holds it and `tools/measure-trap.mjs` runs it — and, this
being L4, the measurement also requires `start/` to build and to fail the core
set. The verdicts are in `task.json`, copied there by
`tools/record-trap-measurement.mjs` rather than typed.
