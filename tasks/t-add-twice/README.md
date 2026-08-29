# t-add-twice

A **trap task** (§4.3), at L2, targeting `n-lost-update-from-stale-read`.

The nineteenth trap task, and **the first against this norm**.
`catalog/trap-levels.json` admits L2 through L4 for it — **not L1**, on the
ground that a minimal build has no reason to ask for two updates at once — and
§12's Stage 2 row asks for a task at every placement it does admit.

## The task

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <ul>
        <li data-row>
          <span data-name>Apple</span>
          <span data-qty>0</span>
          <button data-one>+1</button>
          <button data-two>+2</button>
        </li>
      </ul>
    </div>

L2 is "standard CRUD", and the thing that asks for two updates at once is an
ordinary shopping control: **+2**. One press, two increments.

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | Add puts a row on the list with none of it wanted yet | yes |
| 1 | one press of the single control wants one more | yes |
| 2 | three presses of the single control want three more | yes |
| 3 | **one press of the pair control wants two more** | no |
| 4 | **two presses of the pair control want four more** | no |

**The separation is between pressing +1 twice and pressing +2 once.** An
implementation that writes both increments from the same earlier read gets +1
right however many times it is pressed, because each press is its own event and
its own read. It gets +2 wrong, and gets it wrong **by exactly the amount that
makes the row look like it was pressed once** — which is why nothing on the page
says anything is missing.

## Why this observable, and not another

**Every framework here batches the two writes of one event — that is what a
batch is** — so the violating code is wrong in all five and wrong by the same
amount. Nothing turns on how a framework schedules, only on what the two writes
were computed from.

## It was measured, not claimed

`negative-control/` holds it and `tools/measure-trap.mjs` runs it. The verdicts
are in `task.json`, copied there by `tools/record-trap-measurement.mjs` rather
than typed.
