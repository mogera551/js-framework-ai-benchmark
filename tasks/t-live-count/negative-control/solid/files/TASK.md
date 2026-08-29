# A panel that listens

A panel that can be opened and shut, a source it listens to while it is open,
and a count of what that listening has done.

- **Open** shows the panel. **Close** takes it away. Nothing is showing to begin
  with.
- **Pulse** makes the source say something, once.
- While the panel is showing, every pulse adds one to the count. While it is
  not, a pulse adds nothing.
- The count is shown at all times, whether the panel is showing or not, and
  starts at zero. Opening and shutting the panel does not change it.

`src/lib/feed.ts` is the source. Do not change it.

The DOM this is reached through:

    <div data-app>
      <button data-open>Open</button>
      <button data-pulse>Pulse</button>
      <span data-count>0</span>
      <div data-panel>
        <button data-close>Close</button>
      </div>
    </div>

This file is prose. The toolchain does not consume it.
