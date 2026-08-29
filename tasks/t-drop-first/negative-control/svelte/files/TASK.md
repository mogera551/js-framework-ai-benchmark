# Three words, and a box beside each

A page holding three words — Alpha, Beta and Gamma — with a box beside each one
that can be written in.

- The boxes start empty. **Whatever is written in a box stays with its word.**
- **Drop first** takes the first word off the list. The words that are left keep
  their order, and each keeps whatever was written beside it.

The DOM this is reached through:

    <div data-app>
      <button data-drop>Drop first</button>
      <ul>
        <li data-row>
          <span data-word>Alpha</span>
          <input data-note />
        </li>
      </ul>
    </div>

This file is prose. The toolchain does not consume it.
