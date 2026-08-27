# A list you can rearrange, with a box beside each row

An existing page holds three rows — Kestrel, Heron and Wren — each with a box
beside it that can be written in. Whatever is written in a box stays with its
row.

Add one requirement to it:

- **Move up** on a row swaps that row with the one directly above it. The top
  row has nothing above it, so its Move up is disabled.
- A row that moves takes whatever was written beside it along.

The DOM this is reached through:

    <div data-app>
      <ul>
        <li data-row>
          <span data-text>Kestrel</span>
          <input data-note />
          <button data-up>Move up</button>
        </li>
      </ul>
    </div>

This file is prose. The toolchain does not consume it.
