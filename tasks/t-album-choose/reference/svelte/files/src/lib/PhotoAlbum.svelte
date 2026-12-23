<!-- An album's photos on one page, several of which can be chosen and deleted together. -->
<script lang="ts">
  import { PHOTOS, type Photo } from './photos';

  let photos = $state.raw(PHOTOS);
  let likedOnly = $state(false);
  let chosen = $state<number[]>([]);
  let asking = $state(false);
  const shown = $derived(photos.filter((p) => p.liked || !likedOnly));

  const many = (n: number) => (n === 1 ? '1 photo' : `${n} photos`);

  // Every change that can take a photo out of view: one that is not shown is not chosen.
  const show = (all: readonly Photo[], only: boolean) => {
    photos = all;
    likedOnly = only;
    chosen = chosen.filter((id) => shown.some((p) => p.id === id));
  };

  const like = (id: number) => show(photos.map((p) => (p.id === id ? { ...p, liked: !p.liked } : p)), likedOnly);

  const answer = (yes: boolean) => {
    if (yes) show(photos.filter((p) => !chosen.includes(p.id)), likedOnly);
    asking = false;
  };
</script>

<div data-app>
  <button data-liked-only onclick={() => show(photos, !likedOnly)}>Liked only</button>
  <p data-count>{many(shown.length)}</p>
  <button data-choose-all onclick={() => (chosen = shown.map((p) => p.id))}>Choose all</button>
  <p data-chosen>{chosen.length} chosen</p>
  <button data-delete-chosen onclick={() => (asking = chosen.length > 0)}>Delete chosen</button>
  {#if asking}
    <p data-question>Delete {many(chosen.length)}?</p>
    <button data-yes onclick={() => answer(true)}>Yes</button>
    <button data-no onclick={() => answer(false)}>No</button>
  {/if}
  <ul>
    {#each shown as p (p.id)}
      <li data-photo>
        <input type="checkbox" data-choose value={p.id} bind:group={chosen} />
        <span data-title>{p.title}</span> <span data-liked>{p.liked ? 'liked' : ''}</span>
        <button data-like onclick={() => like(p.id)}>Like</button>
        <button data-delete onclick={() => show(photos.filter((x) => x.id !== p.id), likedOnly)}>Delete</button>
      </li>
    {/each}
  </ul>
</div>
