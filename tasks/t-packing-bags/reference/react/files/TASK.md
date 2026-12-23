# Packing

A page of bags, each with its own list of things to put in it.

- **Add bag** puts a bag after the others. A blank name, or one another bag has, adds
  none and leaves the field as it is.
- Each bag has its own field with **Add**, a list of things with a checkbox each, a
  count (`1 of 3 packed`) and **Take off**. What is typed into a bag's field stays there
  whatever is done to the other bags.
- The page says how it stands with all bags together: `nothing to pack`,
  `4 still to pack` or `everything is packed`.

The DOM this is reached through:

    <div data-app>
      <input data-new-bag /> <button data-add-bag>Add bag</button>
      <p data-standing>1 still to pack</p>
      <section data-bag>
        <h2 data-bag-name>Rucksack</h2> <p data-packed>0 of 1 packed</p>
        <input data-new-thing /> <button data-add-thing>Add</button>
        <button data-take-off>Take off</button>
        <li data-thing> <input type="checkbox" data-tick /> <span data-thing-name>Torch</span> </li>
      </section>
    </div>

This file is prose. The toolchain does not consume it.
