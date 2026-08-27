# A list kept in step with a service, and a note on every row

A page that fetches its rows from a service and lets a note be written beside
each one.

- The page fetches its rows as soon as it opens and shows them as the service
  sent them. Each row shows its text and a box for a note.
- **Sync** asks the service again and shows what comes back. Sometimes there is
  something new; sometimes the answer is exactly what is already on the page.
- **A sync does not interrupt anyone writing a note.** What they have written is
  still there afterwards, and so is the part of it they had selected — whether
  the sync brought something new or brought nothing at all.

The DOM this is reached through:

    <div data-app>
      <button data-sync>Sync</button>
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
