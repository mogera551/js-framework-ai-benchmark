# A list with a detail that listens

A list of named rows, a way to add one, and a detail area for whichever row is
picked.

- Typing a name into the **new** field and pressing **Add** puts a row on the
  list with that name, and empties the field.
- Pressing a row **picks** it, and the detail area appears showing that row's
  name. Picking another row shows that one instead.
- **Close** takes the detail area away. Nothing is picked afterwards.
- **Pulse** makes the source say something, once.
- While the detail area is showing, every pulse adds one to the count. While it
  is not, a pulse adds nothing. The count is shown at all times, whether the
  detail area is showing or not, and starts at zero.

`src/lib/feed.ts` is the source. Do not change it.

The DOM this is reached through:

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <button data-pulse>Pulse</button>
      <ul>
        <li data-row><button data-pick>Apple</button></li>
      </ul>
      <span data-count>0</span>
      <div data-detail>
        <span data-name>Apple</span>
        <button data-close>Close</button>
      </div>
    </div>

This file is prose. The toolchain does not consume it.
