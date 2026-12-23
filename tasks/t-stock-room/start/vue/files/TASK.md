# The stock room

A page that lists a stock room's parts, with how many there are of each.

- When the page opens it asks the stock room for its parts, through `src/lib/api.ts`,
  and lists them in the stock room's order. **Read again** asks for them again.
- A part can be added, renamed and removed, and one more put in stock or one taken out.
- Each change is asked of the stock room. The page is held until the answer has come,
  and then reads the list again. Where the stock room refused the change, the page says
  so: `refused: one less of Bolts`.

The DOM this is reached through:

    <div data-app>
      <input data-new-name /> <button data-add> <button data-read>
      <p data-said>
      <p data-total>20 in stock</p>
      <li data-part> … one per part
        <span data-name> <span data-count>
        <button data-more> <button data-less>
        <input data-name-field /> <button data-rename>
        <button data-remove>

`src/lib/api.ts` is the service, and the page asks everything through it.

This file is prose. The toolchain does not consume it.
