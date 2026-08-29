# A list with a detail and a shortcut

A list of named rows, a way to add one, and a detail area for whichever row is
picked.

- Typing a name into the **new** field and pressing **Add** puts a row on the
  list with that name, and empties the field.
- Pressing a row **picks** it, and the detail area appears showing that row's
  name. Picking another row shows that one instead.
- **Close** takes the detail area away. Nothing is picked afterwards.
- While the detail area is showing, pressing **+** anywhere on the page adds one
  to a tally. The tally is shown at all times and starts at zero. While no
  detail area is showing, **+** does nothing.

The DOM this is reached through:

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <ul>
        <li data-row><button data-pick>Apple</button></li>
      </ul>
      <span data-tally>0</span>
      <div data-detail>
        <span data-name>Apple</span>
        <button data-close>Close</button>
      </div>
    </div>

This file is prose. The toolchain does not consume it.
