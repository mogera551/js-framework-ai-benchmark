// An album's photos on one page.
import { createSignal, For } from 'solid-js';
import { PHOTOS } from './lib/photos';

const many = (n: number) => (n === 1 ? '1 photo' : `${n} photos`);

export function PhotoAlbum() {
  const [photos, setPhotos] = createSignal(PHOTOS);
  const [likedOnly, setLikedOnly] = createSignal(false);

  const shown = () => photos().filter((p) => p.liked || !likedOnly());
  const like = (id: number) => setPhotos(photos().map((p) => (p.id === id ? { ...p, liked: !p.liked } : p)));

  return (
    <div data-app>
      <button data-liked-only onClick={() => setLikedOnly(!likedOnly())}>Liked only</button>
      <p data-count>{many(shown().length)}</p>
      <ul>
        <For each={shown()}>{(p) => (
          <li data-photo>
            <span data-title>{p.title}</span> <span data-liked>{p.liked ? 'liked' : ''}</span>
            <button data-like onClick={() => like(p.id)}>Like</button>
            <button data-delete onClick={() => setPhotos(photos().filter((x) => x.id !== p.id))}>Delete</button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
