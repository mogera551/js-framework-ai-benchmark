# A shopping basket

A page holding a basket of things to buy.

- The basket starts empty, and the total starts at nothing.
- Typing a name into the **new** field and pressing **Add** puts it on the list,
  wanted once, and empties the field. A field with nothing but spaces in it adds
  nothing.
- Each row shows its name, how many are wanted, and three buttons: **More**
  raises that row by one, **Fewer** lowers it by one but never below nothing,
  and **Take out** removes that row and leaves the others as they were.
- The **total** is how many things are wanted across the whole basket, whatever
  is being shown.
- **Only what is wanted** hides the rows at nothing; pressing it again shows
  them all.

The DOM this is reached through:

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <button data-only-wanted>Only what is wanted</button>
      <ul>
        <li data-row>
          <span data-name>Bread</span>
          <span data-qty>1</span>
          <button data-more>More</button>
          <button data-less>Fewer</button>
          <button data-remove>Take out</button>
        </li>
      </ul>
      <span data-total>1</span>
    </div>

`src/lib/basket.ts` is already in the tree: it holds the five things that can be
done to a basket.

This file is prose. The toolchain does not consume it.
