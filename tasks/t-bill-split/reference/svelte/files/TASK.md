# Splitting a bill

A page that splits a restaurant bill between the people at the table.

- Two fields, the bill (empty when the page opens) and the people (`1`), and a tip of
  0, 10, 15 or 20 percent (10), chosen with radio buttons.
- Four figures follow what is typed and chosen: the tip (a half rounded up), the total,
  what each pays (rounded up), and what is over once everyone has paid it.
- The bill is a whole number of at least nothing and the people one of at least one.
  While either is anything else, every figure is `-`.

The DOM this is reached through:

    <div data-app>
      <input data-bill /> <input data-people />
      <input type="radio" data-tip value="10" /> … one per percentage
      <span data-tip-amount>10</span> <span data-total>110</span>
      <span data-each>37</span> <span data-over>1</span>
    </div>

This file is prose. The toolchain does not consume it.
