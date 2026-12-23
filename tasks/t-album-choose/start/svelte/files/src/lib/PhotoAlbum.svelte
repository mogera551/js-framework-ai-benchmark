<!-- An album's photos on one page. -->
<script lang="ts">
  import { PHOTOS } from './photos';

  let photos = $state.raw(PHOTOS);
  let likedOnly = $state(false);
  const shown = $derived(photos.filter((p) => p.liked || !likedOnly));

  const many = (n: number) => (n === 1 ? '1 photo' : `${n} photos`);
  const like = (id: number) => (photos = photos.map((p) => (p.id === id ? { ...p, liked: !p.liked } : p)));
</script>

<div data-app>
  <button data-liked-only onclick={() => (likedOnly = !likedOnly)}>Liked only</button>
  <p data-count>{many(shown.length)}</p>
  <ul>
    {#each shown as p (p.id)}
      <li data-photo>
        <span data-title>{p.title}</span> <span data-liked>{p.liked ? 'liked' : ''}</span>
        <button data-like onclick={() => like(p.id)}>Like</button>
        <button data-delete onclick={() => (photos = photos.filter((x) => x.id !== p.id))}>Delete</button>
      </li>
    {/each}
  </ul>
</div>
