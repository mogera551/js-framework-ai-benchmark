<!-- NOT A DELIVERABLE. The negative control for t-find-rows in svelte: THE FILTER
     RE-NUMBERS WHAT IT KEPT, and nothing else is changed. Narrowing the list
     moves the surviving rows up, so their numbers change, so their ids change, so
     every one of them is thrown away and made again — several times a second,
     while somebody is typing. The tick goes with them. That is
     n-list-row-interaction-lost exactly. -->
<script lang="ts">
  import { BIRDS } from './birds';

  let needle = $state('');

  const shown = $derived.by(() => {
    const kept = BIRDS.filter((b) => b.name.toLowerCase().includes(needle.toLowerCase()));
    return kept.map((b, i) => ({ ...b, id: `row-${i}` }));
  });

  const write = (e: Event) => { needle = (e.target as HTMLInputElement).value; };
</script>

<div data-app>
  <input data-search value={needle} oninput={write} />
  <ul>
    {#each shown as bird (bird.id)}
      <li data-row>
        <span data-name>{bird.name}</span>
        <input data-pick type="checkbox" />
      </li>
    {/each}
  </ul>
</div>
