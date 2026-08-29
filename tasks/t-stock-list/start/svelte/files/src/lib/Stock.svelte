<!-- The stock list for svelte, written in SVELTE 4 syntax: let for state, $:
     for what is derived from it, on:click for handlers.

     THE OPT-OUT IS PART OF THE STARTING STATE AND NOT A WORKAROUND. This
     scaffold turns runes mode on for the whole project, and in runes mode $:
     is an error rather than a deprecation - so a Svelte 5 project with one
     component still on the old syntax marks that component, which is exactly
     the shape a half-migrated application has. Removing this line is part of
     the migration.

     It was found by MEASUREMENT and not by reading: the core acceptance set
     PASSED on this tree while the build FAILED on it, because vitest compiles
     the component through its own config and the build compiles it through the
     project s. A test that passes is not a build that passes. -->
<svelte:options runes={false} />
<script lang="ts">
  import { add, remove, rename, shown, toggle, type Filter, type Item } from './stock';

  let items: Item[] = [];
  let name = '';
  let count = '';
  let filter: Filter = 'all';

  $: visible = shown(items, filter);

  const writeName = (e: Event) => { name = (e.target as HTMLInputElement).value; };
  const writeCount = (e: Event) => { count = (e.target as HTMLInputElement).value; };
  const put = () => { items = add(items, name, Number(count)); };
</script>

<div data-app>
  <input data-new-name value={name} on:input={writeName} />
  <input data-new-count value={count} on:input={writeCount} />
  <button data-add on:click={put}>Add</button>
  <button data-filter-all on:click={() => (filter = 'all')}>All</button>
  <button data-filter-in on:click={() => (filter = 'in')}>In stock</button>
  <button data-filter-out on:click={() => (filter = 'out')}>Out of stock</button>
  <ul>
    {#each visible as item (item.id)}
      <li data-row>
        <span data-name>{item.name}</span>
        <span data-count>{item.count}</span>
        {#if item.inStock}<span data-in-stock>in stock</span>{/if}
        <button data-rename on:click={() => (items = rename(items, item.id, name))}>Rename</button>
        <button data-toggle on:click={() => (items = toggle(items, item.id))}>Toggle</button>
        <button data-remove on:click={() => (items = remove(items, item.id))}>Take off</button>
      </li>
    {/each}
  </ul>
</div>
