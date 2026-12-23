# Seats in a hall

A page that books seats in a small hall.

- The seats are in `src/lib/hall.ts`, each with a name, a price and whether it is taken
  when the page opens. Each is a button with its name and its state: `free`, `picked`
  or `taken`.
- A free seat that is pressed is picked, a picked one is free again, a taken one stays
  as it is. No more than four are picked at once: a fifth is left free, and the page
  says `four seats at most`.
- The picked seats are listed in the hall's order, with what they cost together.
- **Book** makes the picked seats taken and says how many: `1 seat booked`,
  `3 seats booked`. With nothing picked it does nothing.
- What the page says stays until the next press that does something.

The DOM this is reached through:

    <div data-app>
      <button data-seat> <span data-seat-name>A1</span> <span data-seat-state>free</span> </button> … one per seat
      <ul> <li data-pick>A1</li> … one per picked seat </ul>
      <span data-cost>12</span>
      <button data-book>Book</button>
      <p data-said></p>
    </div>

This file is prose. The toolchain does not consume it.
