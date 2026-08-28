<!-- The feed for svelte, written in SVELTE 4 syntax: onMount for loading, a
     writable store for what it has, read through $feed.

     THE OPT-OUT IS PART OF THE STARTING STATE AND NOT A WORKAROUND. This
     scaffold turns runes mode on for the whole project, and in runes mode the
     Svelte 4 forms are errors rather than deprecations - so a Svelte 5 project
     with one component still on the old syntax marks that component, which is
     exactly the shape a half-migrated application has. Removing this line is
     part of the migration. -->
<svelte:options runes={false} />
<script lang="ts">
  import { onMount } from 'svelte';
  import { writable } from 'svelte/store';
  import { asking, failed, loaded, parse, reasonOf, starting, type Feed } from './feed';
  import { get } from './transport';

  const feed = writable<Feed>(starting());

  const load = async () => {
    feed.update((was) => asking(was));
    try {
      const posts = parse(await get());
      feed.update((was) => (posts === null ? failed('the feed could not be read') : loaded(was, posts)));
    } catch (e) {
      feed.set(failed(reasonOf(e)));
    }
  };

  onMount(() => { void load(); });
</script>

<div data-app>
  <span data-state>{$feed.state}</span>
  <span data-problem>{$feed.problem}</span>
  <button data-again on:click={() => { void load(); }}>Load again</button>
  <ul>
    {#each $feed.posts as post (post.id)}
      <li data-post>
        <span data-title>{post.title}</span>
      </li>
    {/each}
  </ul>
</div>
