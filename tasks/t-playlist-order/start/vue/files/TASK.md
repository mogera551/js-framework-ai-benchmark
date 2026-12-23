# A list of songs

A page that plays a list of songs, one after another.

- The songs are in `src/lib/songs.ts`, in the order they are played.
- **Play** on a song plays it. The page says which song is playing, and that song is
  marked in the list.
- **Next** goes on to the song below the one that is playing. After the last one nothing
  plays. With nothing playing, Next does nothing.

The DOM this is reached through:

    <div data-app>
      <p data-now>Lanterns</p> … empty while nothing plays
      <button data-next>Next</button>
      <li data-song>
        <span data-title>Lanterns</span> <span data-mark>playing</span> … empty on the others
        <button data-play>Play</button>
      </li>
    </div>

This file is prose. The toolchain does not consume it.
