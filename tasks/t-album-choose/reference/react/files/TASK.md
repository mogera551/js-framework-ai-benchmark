# An album

A page of an album's photos.

- The photos are in `src/lib/photos.ts`, in the album's order, some of them liked.
- **Like** likes a photo, or takes the like back. **Delete** deletes it.
- **Liked only** shows the liked photos alone, and pressed again shows them all.
- The page says how many photos are shown, `6 photos` or `1 photo`.
- A checkbox chooses a photo, **Choose all** every photo that is shown, and the page says
  how many are chosen. A photo that stops being shown is not chosen any more.
- **Delete chosen** asks `Delete 2 photos?` first, with **Yes** and **No**.

The DOM this is reached through:

    <div data-app>
      <button data-liked-only>Liked only</button> <p data-count>6 photos</p>
      <button data-choose-all>Choose all</button> <p data-chosen>2 chosen</p>
      <button data-delete-chosen>Delete chosen</button>
      <p data-question>Delete 2 photos?</p> <button data-yes>Yes</button> <button data-no>No</button> … while it asks
      <li data-photo>
        <input type="checkbox" data-choose />
        <span data-title>Pier</span> <span data-liked>liked</span> … empty on one that is not
        <button data-like>Like</button> <button data-delete>Delete</button>
      </li>
    </div>

This file is prose. The toolchain does not consume it.
