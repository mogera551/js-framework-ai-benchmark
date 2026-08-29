<!-- The reference implementation of t-feed-page for svelte: the current API,
     $state and $effect, and no store at all. -->
<script lang="ts">
  import { failed, loaded, parse, reasonOf, starting, type Feed } from './feed';
  import { get } from './transport';

  let feed = $state<Feed>(starting());

  const load = async () => {
    feed = starting();
    try {
      const posts = parse(await get());
      feed = posts === null ? failed('the feed could not be read') : loaded(feed, posts);
    } catch (e) {
      feed = failed(reasonOf(e));
    }
  };

  $effect(() => { void load(); });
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
