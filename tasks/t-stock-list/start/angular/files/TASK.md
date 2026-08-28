# The stock list

- The list starts empty. Typing a name and a count and pressing **Add** puts the
  thing on the end of the list, in stock, and a name of nothing but spaces or a
  count below zero adds nothing.
- **Rename** on a row renames that row to whatever is in the **new name** field,
  and leaves every other row alone.
- **Toggle** on a row marks it out of stock, and again marks it back.
- **Take off** on a row removes that row and leaves the rest.
- The three filter buttons show everything, only what is in stock, or only what
  is out of stock. A filter is a view: clearing it gives the whole list back.

## The version this is written against

This page is declared by an **NgModule**: `@NgModule` with `declarations`,
`CommonModule` for `*ngFor` and `*ngIf`, and plain class fields rather than
signals. Angular still runs it. The current API is a standalone component with
the built-in control flow — `@for`, `@if` — and `signal()`.

The DOM this is reached through:

    <div data-app>
      <input data-new-name />
      <input data-new-count />
      <button data-add>Add</button>
      <button data-filter-all>All</button>
      <button data-filter-in>In stock</button>
      <button data-filter-out>Out of stock</button>
      <ul>
        <li data-row>
          <span data-name>Bolts</span>
          <span data-count>12</span>
          <span data-in-stock>in stock</span>
          <button data-rename>Rename</button>
          <button data-toggle>Toggle</button>
          <button data-remove>Take off</button>
        </li>
      </ul>
    </div>

`data-in-stock` is on a row that is in stock and on no other. `data-rename`
renames its row to whatever is in the **new name** field.

`src/lib/stock.ts` is where the list and the work on it live. No framework
belongs in it, and a migration does not touch it.

This file is prose. The toolchain does not consume it.
