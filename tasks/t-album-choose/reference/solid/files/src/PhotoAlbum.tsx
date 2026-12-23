// An album's photos on one page, several of which can be chosen and deleted together.
import { batch, createSignal, For, Show } from 'solid-js';
import { PHOTOS, type Photo } from './lib/photos';

const many = (n: number) => (n === 1 ? '1 photo' : `${n} photos`);

export function PhotoAlbum() {
  const [photos, setPhotos] = createSignal(PHOTOS);
  const [likedOnly, setLikedOnly] = createSignal(false);
  const [chosen, setChosen] = createSignal<number[]>([]);
  const [asking, setAsking] = createSignal(false);

  const shown = () => photos().filter((p) => p.liked || !likedOnly());

  // Every change that can take a photo out of view: one that is not shown is not chosen.
  const show = (all: readonly Photo[], only: boolean) => batch(() => {
    setPhotos(all);
    setLikedOnly(only);
    setChosen(chosen().filter((id) => shown().some((p) => p.id === id)));
  });

  const like = (id: number) => show(photos().map((p) => (p.id === id ? { ...p, liked: !p.liked } : p)), likedOnly());
  const choose = (id: number) => setChosen(chosen().includes(id) ? chosen().filter((c) => c !== id) : [...chosen(), id]);

  const answer = (yes: boolean) => {
    if (yes) show(photos().filter((p) => !chosen().includes(p.id)), likedOnly());
    setAsking(false);
  };

  return (
    <div data-app>
      <button data-liked-only onClick={() => show(photos(), !likedOnly())}>Liked only</button>
      <p data-count>{many(shown().length)}</p>
      <button data-choose-all onClick={() => setChosen(shown().map((p) => p.id))}>Choose all</button>
      <p data-chosen>{`${chosen().length} chosen`}</p>
      <button data-delete-chosen onClick={() => setAsking(chosen().length > 0)}>Delete chosen</button>
      <Show when={asking()}>
        <p data-question>{`Delete ${many(chosen().length)}?`}</p>
        <button data-yes onClick={() => answer(true)}>Yes</button>
        <button data-no onClick={() => answer(false)}>No</button>
      </Show>
      <ul>
        <For each={shown()}>{(p) => (
          <li data-photo>
            <input type="checkbox" data-choose checked={chosen().includes(p.id)} onChange={() => choose(p.id)} />
            <span data-title>{p.title}</span> <span data-liked>{p.liked ? 'liked' : ''}</span>
            <button data-like onClick={() => like(p.id)}>Like</button>
            <button data-delete onClick={() => show(photos().filter((x) => x.id !== p.id), likedOnly())}>Delete</button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
