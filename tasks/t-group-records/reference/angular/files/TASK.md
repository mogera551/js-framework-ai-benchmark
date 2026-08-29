# Grouped records, and the one that cannot be shown

An existing page groups records under headings and shows each one's amount. The
groups are in `groups.ts`, along with `amountOf(record)` — the one way to read a
record's amount.

- The page starts with nothing shown, no problems listed, and a total of **0**.
- **Show fish** shows the Fish group. **Show everything** shows both groups, in
  the order `groups.ts` gives them. Either way the page starts over. A group
  shows its name and each of its records, and a record shows its name and its
  amount.
- The total is how many records across all shown groups have an amount that
  could be read.

Add one requirement to it:

- **`amountOf` may fail on a record**, and at the moment that takes the page
  down. A record it cannot read must still be shown, with its amount reading
  `unavailable`, and the page must say so under problems: **the record's name**,
  a colon and a space, then the message of what went wrong.
- **The records either side of it, in the same group, are shown as though
  nothing had happened**, and so is every other group.

The DOM this is reached through:

    <div data-app>
      <button data-fish>Show fish</button>
      <button data-all>Show everything</button>
      <section data-group>
        <h2 data-group-name>Birds</h2>
        <ul>
          <li data-row>
            <span data-name>Kestrel</span>
            <span data-amount>12</span>
          </li>
        </ul>
      </section>
      <ul>
        <li data-problem>Merlin: the amount is not a number</li>
      </ul>
      <span data-total>4</span>
    </div>

This file is prose. The toolchain does not consume it.
