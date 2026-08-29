# Two tabs and a panel

Two tabs — **Notes** and **Files** — and one panel below them.

- Nothing is open to begin with. The panel says `idle` and shows nothing.
- Pressing a tab opens it. While its contents are being fetched the panel says
  `loading` and shows nothing; once they arrive it says `ready` and shows them.
- Pressing the other tab opens that one instead.
- **Close** shuts whatever is open. The panel goes back to `idle` and shows
  nothing.

The panel shows the contents of the tab that is open, and nothing when none is.

`src/lib/api.ts` is the service the contents come from. Do not change it.

The DOM this is reached through:

    <div data-app>
      <button data-tab data-tab-id="notes">Notes</button>
      <button data-tab data-tab-id="files">Files</button>
      <button data-close>Close</button>
      <div data-panel>
        <span data-state>ready</span>
        <span data-text>Contents of files</span>
      </div>
    </div>

This file is prose. The toolchain does not consume it.
