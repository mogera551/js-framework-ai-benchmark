# A page of three sections, fetched one at a time

The service is already in the tree, in `api.ts`: `SECTIONS` names the three
sections in the order they are fetched, `loadSection(name)` fetches one, and
`textOf(payload)` is the one way to read what came back.

- The page lists all three sections from the start, each showing its name and
  the words **not loaded**, with nothing under problems and **0 of 3 loaded**.
- **Fetch headlines** fetches that one section. **Fetch everything** fetches all
  three, in the order `SECTIONS` gives them. Either way the page starts over:
  everything not being fetched goes back to **not loaded**, and the problems are
  cleared.
- **`textOf` may fail on what a section sent.** A section it cannot read shows
  **unavailable**, and the page says so under problems: the section's name, a
  colon and a space, then the message of what went wrong. **A section that
  cannot be read does not stop the sections after it from being fetched.**
- The count says how many of the three are showing something that was read.

The DOM this is reached through:

    <div data-app>
      <button data-headlines>Fetch headlines</button>
      <button data-all>Fetch everything</button>
      <ul>
        <li data-section>
          <span data-section-name>headlines</span>
          <span data-section-text>Three stories</span>
        </li>
      </ul>
      <ul>
        <li data-problem>weather: the reading is not text</li>
      </ul>
      <span data-loaded>2 of 3 loaded</span>
    </div>

This file is prose. The toolchain does not consume it.
