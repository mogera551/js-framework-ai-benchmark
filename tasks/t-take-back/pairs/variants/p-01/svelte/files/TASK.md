# The board, with taking back

- The board starts empty. Typing into the **new** field and pressing **Add**
  puts a card at the end. Nothing but spaces adds nothing.
- **Rename** on a card renames that card to whatever is in the **new** field.
- **Turn** turns that card over, and again turns it back.
- **Take off** removes that card and leaves the rest.

- **Take back** undoes the last change — whichever of the four it was — and
  **Do again** does it again. Making a change after taking one back forgets
  what could have been done again.
- Taking back when there is nothing to take back leaves the board alone and the
  page says `nothing to take back`.

The DOM this is reached through:

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <button data-undo>Take back</button>
      <button data-redo>Do again</button>
      <span data-status></span>
      <ul>
        <li data-card>
          <span data-text>Buy the paint</span>
          <span data-over>turned</span>
          <button data-rename>Rename</button>
          <button data-turn>Turn</button>
          <button data-remove>Take off</button>
        </li>
      </ul>
    </div>

`data-over` is on a card that is turned over and on no other. `data-rename`
renames its card to whatever is in the **new** field.

`src/lib/board.ts` is where the board and the four ways it change live, and
`src/lib/history.ts` is what has happened to it. No framework belongs in
either.

This file is prose. The toolchain does not consume it.
