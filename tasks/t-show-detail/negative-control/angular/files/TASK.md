# A short list, three ways of looking at it, and a detail on each row

A page holding three things to do:

| | |
|---|---|
| Post the letter | already done |
| Water the plants | not done |
| Call the bank | not done |

- Three buttons choose what is shown: **all**, **active** (the ones not done),
  and **done**. The page starts on **all**.
- Each row shows its text, a **Done** button that flips whether that item is
  done, and an **Open** button.
- **Open** shows a line of detail under that row, and pressing it again hides
  it. Each row opens and closes on its own, and **a row that is open stays open
  — with its own item — however the list is filtered or an item is marked
  done.**

The DOM this is reached through:

    <div data-app>
      <button data-filter data-filter-id="all">all</button>
      <button data-filter data-filter-id="active">active</button>
      <button data-filter data-filter-id="done">done</button>
      <ul>
        <li data-row>
          <span data-text>Post the letter</span>
          <button data-toggle>Done</button>
          <button data-open>Open</button>
          <span data-detail>Post the letter in full</span>
        </li>
      </ul>
    </div>

`[data-detail]` is there only while that row is open.

This file is prose. The toolchain does not consume it.
