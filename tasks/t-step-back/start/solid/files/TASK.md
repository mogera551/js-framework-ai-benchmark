# A list and a running total

A list of words with a running total of their letters, and a way to take back
the last change.

- Typing a word into the **new** field and pressing **Add** puts it at the end of
  the list, and empties the field.
- The total is how many letters all the words on the list have between them.

The DOM this is reached through:

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <ul>
        <li data-row>Apple</li>
      </ul>
      <span data-total>5</span>
    </div>

This file is prose. The toolchain does not consume it.
