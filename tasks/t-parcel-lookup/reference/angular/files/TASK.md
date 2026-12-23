# Looking up a parcel

A page that looks up where a parcel is by its code.

- **Look up** asks the carrier's service, `src/lib/api.ts`, about the code typed. The
  service answers later, not always in the order it was asked, with the parcel or with
  nothing, and it may fail.
- The page says `looking`, then `found`, `no parcel with this code` or `could not ask`. A
  parcel that was found is shown with its code, status and place. After a failure
  **Try again** asks about the same code.
- Only the latest look-up counts: the answer to an earlier one changes nothing.
- The codes that were found are listed, each once, the latest at the top. Each is a
  button that looks its code up again.

The DOM this is reached through:

    <div data-app>
      <input data-code /> <button data-look-up>Look up</button>
      <p data-standing>found</p>
      <button data-try-again>Try again</button> … only after a failure
      <section data-parcel>
        <span data-parcel-code>QX881</span> <span data-parcel-status>delivered</span>
        <span data-parcel-place>Truro</span>
      </section>
      <button data-found>QX881</button> … one per code found
    </div>

This file is prose. The toolchain does not consume it.
