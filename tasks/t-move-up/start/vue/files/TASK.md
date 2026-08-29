# A list with a box beside each row

A page holding three rows — Kestrel, Heron and Wren — each with a box beside it
that can be written in. Whatever is written in a box stays with its row.

The DOM this is reached through:

    <div data-app>
      <ul>
        <li data-row>
          <span data-text>Kestrel</span>
          <input data-note />
        </li>
      </ul>
    </div>

This file is prose. The toolchain does not consume it.
