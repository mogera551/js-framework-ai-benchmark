# The members of a club

A page that shows a club's members in a table that can be sorted and searched.

- The members are in `src/lib/members.ts`, in the register's order: a name, a town and
  the year each joined. The page opens with all of them in that order.
- Pressing a heading sorts by its column, the lowest first; pressing it again turns the
  rows round. Members level on the column stay in the register's order either way. The
  heading sorted by says `up` or `down`.
- The search field keeps the members whose name or town holds what is typed, upper and
  lower case alike, spaces around it left out.
- The page says how many are shown, `3 of 7 members`, and `no member matches` when none.

The DOM this is reached through:

    <div data-app>
      <input data-search />
      <table>
        <th> <button data-heading="name">Name <span data-way>up</span></button> </th> … town, joined
        <tr data-member> <td data-name>Paula</td> <td data-town>Leeds</td> <td data-joined>2015</td> </tr>
      </table>
      <p data-count>7 of 7 members</p>
      <p data-none>no member matches</p> … only when none does
    </div>

This file is prose. The toolchain does not consume it.
