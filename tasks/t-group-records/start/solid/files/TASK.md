# Grouped records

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
      <span data-total>4</span>
    </div>

This file is prose. The toolchain does not consume it.
