# Undo a rename

A list of named rows, and an editor for whichever row is picked.

- Typing a name into the **new** field and pressing **Add** puts a row on the
  list with that name, and empties the field.
- Pressing a row **picks** it. The editor shows the picked row's name.
- Beside the editor, the page shows how many characters the picked row is
  called. While nothing is picked it reads zero.
- **Save** gives the picked row the name that is in the editor.
- **Undo** puts the picked row's name back to what it was before the last Save.
  Each row remembers its own renames, and Undo can be pressed once for each of
  them. With nothing to put back it does nothing.

The DOM this is reached through:

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <ul>
        <li data-row><button data-pick>Apple</button></li>
      </ul>
      <input data-editor />
      <span data-count>0</span>
      <button data-save>Save</button>
      <button data-undo>Undo</button>
    </div>

This file is prose. The toolchain does not consume it.
