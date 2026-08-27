# A list that is loaded, and a note about what came

A page that fetches rows from a service and says what it got.

- The page starts **idle**, with nothing on the list and nothing to say.
- Pressing **Load** asks the service for rows, telling it how many the page
  already has. While the answer is on its way the page is **loading**; when it
  arrives the page is **ready** and shows what came back. The page goes on
  showing what it already has until the answer arrives.
- **When loading finishes, the page notes how many rows it loaded**, and shows
  that note. It reads `Loaded N rows`. Before anything has been loaded there is
  no note.

The DOM this is reached through:

    <div data-app>
      <button data-load>Load</button>
      <span data-status>ready</span>
      <ul>
        <li data-row>Alpha</li>
      </ul>
      <span data-note>Loaded 3 rows</span>
    </div>

`[data-status]` reads `idle`, `loading` or `ready`.

The service is `loadRows(have)` and is already in the tree. It takes the number
of rows the page is showing and answers with the rows it should be showing.

This file is prose. The toolchain does not consume it.
