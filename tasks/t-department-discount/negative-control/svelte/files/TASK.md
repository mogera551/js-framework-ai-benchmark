# A day's takings

A page that adds up a shop's takings over a day, department by department, and
closes the day.

- Three departments, always in this order: **Bakery**, **Dairy**, **Produce**. The
  department is chosen with a radio button per department, Bakery to start with.
- **Ring up** puts a sale at the end of the list — a department, an item's name, a
  quantity (a whole number, one or more) and the price of one (a whole number,
  nothing or more) — and empties the name, quantity and price fields; the
  department stays chosen. A blank name, or a quantity or price that is not such a
  number, rings nothing up.
- A sale shows its item, department, quantity and line total (quantity times
  price). **+1** adds one; **−1** takes one off, and takes a sale at one off the
  list; **Void** takes it off.
- A department shows its items (quantities added up), its takings (line totals
  added up) and its share of the day's takings as a whole percentage, a half
  rounded up — 0% while the day has taken nothing.
- The day's **takings** are every department's added up. The **leading
  department** has the most takings, the earlier of two that are level, and there
  is none while the day has taken nothing.
- **A discount per department**, a whole percentage from 0 to 100 that starts at 0, set by
  typing it into the department's discount field and pressing its **Apply**; anything else
  leaves it as it was. It takes its percentage off each of the department's open sales,
  the line total rounded to a whole number with a half rounded up, and every figure built
  on line totals follows. A closed day keeps the takings and leading department it was
  closed with, whatever discount is set afterwards and on a page opened later. The
  discounts stay as they are when a day is closed; a page opens with every discount at 0.
- **Close the day** lists the day — `Day 1`, `Day 2` and on, oldest first, with its
  takings and leading department — and starts a new one with no sales. A day with
  no sales is not closed.
- **The closed days are kept** in `src/lib/store.ts`, which keeps one string, and a
  page opened later shows them again and numbers on from the last; the open day is
  not kept. A store this page cannot read leaves it with no closed days, saying
  `the closed days could not be read`; otherwise it says nothing.

The DOM this is reached through:

    <div data-app>
      <input type="radio" data-dept value="Bakery" /> … one per department
      <input data-item /> <input data-qty /> <input data-price />
      <button data-ring>Ring up</button>
      <ul>
        <li data-sale>
          <span data-sale-item>Milk</span> <span data-sale-dept>Dairy</span>
          <span data-sale-qty>3</span> <span data-sale-total>6</span>
          <button data-more>+1</button> <button data-less>−1</button> <button data-void>Void</button>
        </li>
      </ul>
      <table>
        <tr data-dept-row>
          <td data-dept-name>Dairy</td> <td data-dept-items>3</td>
          <td data-dept-takings>6</td> <td data-dept-share>100%</td>
          <td><input data-dept-discount /> <button data-dept-apply>Apply</button></td>
        </tr>
      </table>
      <span data-takings>6</span> <span data-leader>Dairy</span>
      <button data-close>Close the day</button>
      <p data-status></p>
      <ol>
        <li data-closed>
          <span data-closed-day>Day 1</span> <span data-closed-takings>6</span>
          <span data-closed-leader>Dairy</span>
        </li>
      </ol>
    </div>

`src/lib/store.ts` is already in the tree and keeps one string.

This file is prose. The toolchain does not consume it.
