# The shout box

A box the message is written in and shown in. Beside it, the page shows how many
characters the message has.

Two controls:

- **SHOUT** turns the message into upper case.
- **CLEAR** empties the message.

The DOM this is reached through:

    <div data-app>
      <input data-message />
      <span data-count>0</span>
      <button data-shout>Shout</button>
      <button data-clear>Clear</button>
    </div>

This file is prose. The toolchain does not consume it.
