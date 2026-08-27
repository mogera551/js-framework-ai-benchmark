# A price with a discount code

Two fields — a **quantity** and a **discount code** — and the price they come to.

- Every unit costs ten. The total is ten times the quantity.
- The only code that means anything is `SAVE`, in any letter case and with any
  surrounding spaces. While it is entered, a tenth comes off the total, rounded
  to a whole number.
- Beside the total, the page says which code is in force, or `none`.
- Until a quantity of at least one is asked for, the total is zero.

The DOM this is reached through:

    <div data-app>
      <input data-quantity />
      <input data-code />
      <span data-total>27</span>
      <span data-applied>SAVE</span>
    </div>

This file is prose. The toolchain does not consume it.
