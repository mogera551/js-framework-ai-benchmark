# The add-item form

Two fields — a **name** and a **quantity** — and a control marked **Add**.

**Add can only be pressed when both fields are filled in**: the name must not be
blank, and the quantity must be a whole number greater than zero.

Pressing Add puts a row on the list below showing the name and the quantity, and
empties both fields.

The DOM this is reached through:

    <div data-app>
      <input data-name />
      <input data-quantity />
      <button data-add>Add</button>
      <ul>
        <li data-row><span data-label>Apple x3</span></li>
      </ul>
    </div>

This file is prose. The toolchain does not consume it.
