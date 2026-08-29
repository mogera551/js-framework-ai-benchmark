# The reload panel

A panel that can be opened and closed. **Opening it asks the service for the
list** and shows the rows once the answer arrives.

The page shows, at all times:

- **how many times the list has been asked for**, starting at nought;
- **what the panel is doing** — `idle` before anything has been asked for,
  `loading` while an answer is on its way, `ready` once it has arrived.

**While the panel is open, pressing the `r` key anywhere on the page asks the
service for the list again.**

The service is `src/lib/api.ts`. The DOM this is reached through:

    <div data-app>
      <button data-open>Open</button>
      <span data-asked>0</span>
      <span data-state>idle</span>
      <div data-panel>            <!-- only while open -->
        <button data-close>Close</button>
        <ul>
          <li data-row>Alpha</li>
        </ul>
      </div>
    </div>

This file is prose. The toolchain does not consume it.
