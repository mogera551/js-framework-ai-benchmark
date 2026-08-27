# A list that comes from a service, and a box beside each row

A page that fetches its rows from a service and lets a note be written beside
each one.

- The page fetches its rows as soon as it opens, and shows them in the order the
  service sent them. Each row shows its text and a box that can be written in.
- **Refresh** asks the service again. It answers with the same rows in another
  order, and the page shows them in the order it was given.
- **Whatever is written in a box stays with its row**, wherever that row ends up
  in the list.

The DOM this is reached through:

    <div data-app>
      <button data-refresh>Refresh</button>
      <ul>
        <li data-row>
          <span data-text>Kestrel</span>
          <input data-note />
        </li>
      </ul>
    </div>

The service is `loadRows(round)` and is already in the tree. It takes the number
of times the page has asked before and answers with the rows for that round.

This file is prose. The toolchain does not consume it.
