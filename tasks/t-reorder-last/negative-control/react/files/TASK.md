# A list you can reorder

A list of named rows, each with a quantity, a way to add one, and a way to order
the same again.

- Typing a name into the **new** field and pressing **Add** puts a row on the
  list with that name and a quantity of zero, and empties the field.
- Each row carries a **+1** control, which raises that row's quantity by one.
- **Save** remembers how many are wanted across the whole list, as one number.
  It is shown on the page and reads zero until something is saved.
- **Reorder** asks for that many more of every row on the list. With two saved,
  a row wanted twice becomes wanted four times.

The DOM this is reached through:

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

This file is prose. The toolchain does not consume it.
