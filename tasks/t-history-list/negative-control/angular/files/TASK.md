# A list, a count, and a history

A list of words, a count of them, and a record of every state the page has been
in.

- Typing a word into the **new** field and pressing **Add** puts it at the end of
  the list, and empties the field.
- The count says how many words are on the list.
- The history is a numbered record. Each entry reads `N rows, count M`, with N
  the number of words on the list and M the count, exactly as the page was
  showing them. A new entry is added every time what the page shows changes, in
  the order it changed, and the record begins with the state the page starts in.

The DOM this is reached through:

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <ul>
        <li data-row>Apple</li>
      </ul>
      <span data-count>1</span>
      <ol>
        <li data-entry>0 rows, count 0</li>
        <li data-entry>1 rows, count 1</li>
      </ol>
    </div>

This file is prose. The toolchain does not consume it.
