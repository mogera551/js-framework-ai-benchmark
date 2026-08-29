# A list you can add to, with a field on every row

A page holding three words — Alpha, Beta and Gamma — with a field beside each
one that can be typed into.

- **Add to top** puts a new word at the front of the list. The first press adds
  `New 1`, the second `New 2`, and so on. The words already on the list keep
  their order behind it.
- **Adding a word does not disturb the row someone is using.** A field that has
  the focus still has it afterwards, and text typed into a field and not yet
  submitted is still there.

The DOM this is reached through:

    <div data-app>
      <button data-add>Add to top</button>
      <ul>
        <li data-row>
          <span data-word>Alpha</span>
          <input data-note />
        </li>
      </ul>
    </div>

This file is prose. The toolchain does not consume it.
