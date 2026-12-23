# The stock room

A page that lists a stock room's parts, with how many there are of each.

- When the page opens it asks the stock room for its parts, through `src/lib/api.ts`,
  and lists them in the stock room's order. **Read again** asks for them again.
- A part can be added, renamed and removed, and one more put in stock or one taken out.
- Each change shows at once and is asked of the stock room as soon as it can be. The page
  shows what the stock room holds, as far as its answers tell, with every change still
  waiting made to it. A change that is refused is gone, and the page says so:
  `refused: one less of Bolts`.
- The page says how many changes are waiting for an answer.

The DOM this is reached through:

    <div data-app>
      <input data-new-name /> <button data-add> <button data-read>
      <p data-said> <p data-waiting>0</p>
      <p data-total>20 in stock</p>
      <li data-part> … one per part
        <span data-name> <span data-count>
        <button data-more> <button data-less>
        <input data-name-field /> <button data-rename>
        <button data-remove>

`src/lib/api.ts` is the service, and the page asks everything through it.

This file is prose. The toolchain does not consume it.
