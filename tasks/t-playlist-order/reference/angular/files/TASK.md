# A list of songs

A page that plays a list of songs, one after another, and lets the list be changed.

- The songs are in `src/lib/songs.ts`, in the order they are played at first.
- **Play** on a song plays it. The page says which song is playing, and that song is
  marked in the list.
- **Next** goes on to the song below the one that is playing. After the last one nothing
  plays, or the first one does while **Repeat** is on. With nothing playing, Next does
  nothing.
- **Move up** and **Move down** move a song one place, and **Take out** takes it off the
  list. The song that is playing goes on playing; when it is the one taken out, the page
  goes on to the one Next would have gone on to.

The DOM this is reached through:

    <div data-app>
      <p data-now>Lanterns</p> … empty while nothing plays
      <button data-next>Next</button>
      <button data-repeat>Repeat</button> <span data-repeating>off</span>
      <li data-song>
        <span data-title>Lanterns</span> <span data-mark>playing</span> … empty on the others
        <button data-play>Play</button> <button data-up>Move up</button>
        <button data-down>Move down</button> <button data-take-out>Take out</button>
      </li>
    </div>

This file is prose. The toolchain does not consume it.
