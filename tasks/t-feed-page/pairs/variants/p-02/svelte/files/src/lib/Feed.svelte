<!-- The reference implementation of t-feed-page for svelte: the current API,
     $state and $effect, and no store at all. -->
<script lang="ts">
  import { untrack } from 'svelte';
  import { asking, failed, loaded, parse, reasonOf, starting, type Feed } from './feed';
  import { get } from './transport';

  let feed = $state<Feed>(starting());

  const load = async () => {
    feed = asking(feed);
    try {
      const posts = parse(await get());
      feed = posts === null ? failed('the feed could not be read') : loaded(feed, posts);
    } catch (e) {
      feed = failed(reasonOf(e));
    }
  };

  // UNTRACKED, and the reason is the whole of why this one line is not the
  // obvious one. load() begins with feed = asking(feed), which READS feed —
  // synchronously, inside the effect — so the effect depends on what it writes
  // and re-runs itself for ever. The measurement said so: the svelte reference
  // failed all five assertions while the other four frameworks passed all five,
  // which is what a loop looks like from outside.
  $effect(() => { untrack(() => { void load(); }); });
</script>

<div data-app>
  <span data-state>{feed.state}</span>
  <span data-problem>{feed.problem}</span>
  <button data-again onclick={() => { void load(); }}>Load again</button>
  <ul>
    {#each feed.posts as post (post.id)}
      <li data-post>
        <span data-title>{post.title}</span>
      </li>
    {/each}
  </ul>
</div>
