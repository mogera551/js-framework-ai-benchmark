# An album

A page of an album's photos.

- The photos are in `src/lib/photos.ts`, in the album's order, some of them liked.
- **Like** likes a photo, or takes the like back. **Delete** deletes it.
- **Liked only** shows the liked photos alone, and pressed again shows them all.
- The page says how many photos are shown, `6 photos` or `1 photo`.

The DOM this is reached through:

    <div data-app>
      <button data-liked-only>Liked only</button> <p data-count>6 photos</p>
      <li data-photo>
        <span data-title>Pier</span> <span data-liked>liked</span> … empty on one that is not
        <button data-like>Like</button> <button data-delete>Delete</button>
      </li>
    </div>

This file is prose. The toolchain does not consume it.
