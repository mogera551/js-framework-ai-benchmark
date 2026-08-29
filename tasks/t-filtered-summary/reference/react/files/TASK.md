# A list with a search and a summary

A list of words, a way to add one, a search over them, and a line summing the
list up.

- Typing a word into the **new** field and pressing **Add** puts it at the end of
  the list, and empties the field.
- The **search** field narrows what the list shows: a row is shown when the
  search text appears anywhere in it, ignoring letter case and surrounding
  spaces. An empty search shows everything.
- The **summary** reads `N of M shown`, where N is how many rows are on the page
  and M is how many are on the list altogether.

The DOM this is reached through:

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <input data-search />
      <ul>
        <li data-row>pear</li>
      </ul>
      <span data-summary>2 of 3 shown</span>
    </div>

This file is prose. The toolchain does not consume it.
