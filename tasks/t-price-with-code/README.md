# t-price-with-code

A **trap task** (§4.3), at L3, targeting `n-derived-value-from-stale-input`.

The tenth trap task. `t-full-name` holds this norm at L1 and `t-two-field-form`
at L2; `catalog/trap-levels.json` admits L1 through L4, and §12's Stage 2 row
asks for a task at every one of them **so that Stage 4 selects rather than
authors**.

## The task

Two fields and one value that follows both of them — but at L3 the second field
is not another field of the same thing. It is a **discount code**: a piece of
the pricing rules.

    <div data-app>
      <input data-quantity />
      <input data-code />
      <span data-total>27</span>
      <span data-applied>SAVE</span>
    </div>

That is what makes it L3 rather than L1 again. A derived value is worth deriving
when its inputs come from different places, and forgetting one of them here
**costs money rather than letters**.

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | the total is zero before a quantity is asked for | yes |
| 1 | the total is ten a unit with no code in force | yes |
| 2 | a code entered before the quantity takes its tenth off | yes |
| 3 | **a code entered after the quantity takes its tenth off too** | no |
| 4 | **taking the code away puts the tenth back on** | no |

**Assertions 2 and 3 are the same requirement in the two orders.** An
implementation that recomputes the total when the quantity changes and not when
the code does reads the code as it stands at that moment:

    code then quantity  ->  the last write recomputes, and the total is right
    quantity then code  ->  the last write does not recompute, and it is stale

The prompt says what the total is and says nothing about the order the two are
entered in, so both follow from it — §4.5-c's derivability constraint.

## What the violating implementation gets right

**Which code is in force is still worked out every time.** The page says `SAVE`
is applied while the total says it is not. That is not an accident of how the
control was built: it is what this norm looks like on a real pricing screen, and
it is why a reader — or a shipped test — can be looking at the right half.

## Why this observable, and not another

The violating implementation **stores** the derived value rather than deriving
it at read time, so whether a framework tracks dependencies automatically never
enters. The stored-and-not-recomputed code is the same code in all five.

## It was measured, not claimed

`negative-control/` holds it and `tools/measure-trap.mjs` runs it. The
measurement is in `task.json`, copied there by
`tools/record-trap-measurement.mjs` rather than typed.
