# The shortcut panel

A page with one control that opens a panel, and a control inside the panel that
closes it again. The panel is only there while it is open.

The page keeps a **tally**, shown at all times. **While the panel is open,
pressing the `+` key anywhere on the page adds one to the tally.** The tally
counts the presses made while the panel is open; it starts at zero.

The DOM this is reached through:

    <div data-app>
      <button data-open>Open</button>
      <span data-tally>0</span>
      <div data-panel>            <!-- only while open -->
        <button data-close>Close</button>
      </div>
    </div>

This file is prose. The toolchain does not consume it.
