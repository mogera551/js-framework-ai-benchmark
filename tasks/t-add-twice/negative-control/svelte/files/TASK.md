# A list with quantities

A list of named rows, each with a quantity, and a way to add one.

- Typing a name into the **new** field and pressing **Add** puts a row on the
  list with that name and a quantity of zero, and empties the field.
- Each row carries two controls. **+1** raises that row's quantity by one.
  **+2** raises it by two.
- Every row shows its own name and its own quantity. A control on one row
  changes that row alone.

The DOM this is reached through:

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

This file is prose. The toolchain does not consume it.
