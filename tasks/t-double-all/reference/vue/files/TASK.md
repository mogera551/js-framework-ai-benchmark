# A list you can double

A list of named rows, each with a quantity and a way to add one.

- Typing a name into the **new** field and pressing **Add** puts a row on the
  list with that name and a quantity of zero, and empties the field.
- Each row carries a **+1** control, which raises that row's quantity by one.
- **Double** asks for as many more of every row as that row already has. A row
  wanted twice becomes wanted four times; a row wanted none of stays at none.

The DOM this is reached through:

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

This file is prose. The toolchain does not consume it.
