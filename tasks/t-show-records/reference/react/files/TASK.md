# A page that shows records, and says what it could not show

Four records are already in the tree, in `records.ts`, along with
`amountOf(record)` — the one way to read a record's amount. Two of the four are
marked recent.

- The page starts with the heading **Nothing shown yet**, no records listed, no
  problems listed, and a total of **0**.
- **Show recent** lists the two recent records under the heading **Recent
  records**. **Show all** lists all four under the heading **All records**. Each
  record shows its name and its amount.
- **`amountOf` may fail on a record.** A record it cannot read is still listed,
  with its amount reading `unavailable`, and the page says why under problems:
  the record's name, a colon and a space, then the message of what went wrong.
  **A record that cannot be shown does not stop the ones after it from being
  shown.**
- The total is how many of the listed records could be shown.

The DOM this is reached through:

    <div data-app>
      <h1 data-heading>All records</h1>
      <button data-recent>Show recent</button>
      <button data-all>Show all</button>
      <ul>
        <li data-row>
          <span data-name>Kestrel</span>
          <span data-amount>12</span>
        </li>
      </ul>
      <ul>
        <li data-problem>Merlin: the amount is not a number</li>
      </ul>
      <span data-total>3</span>
    </div>

This file is prose. The toolchain does not consume it.
