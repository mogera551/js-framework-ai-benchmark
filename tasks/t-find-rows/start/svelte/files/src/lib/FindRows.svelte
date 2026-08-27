<!-- The starting tree of t-find-rows for svelte - NOT the reference.
     §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
     added to it. This is that codebase: the four birds and their boxes, with no
     way to search. It builds, and it fails the core acceptance set. -->
<script lang="ts">
  import { BIRDS } from './birds';

  const shown = BIRDS;
</script>

<div data-app>
  <ul>
    {#each shown as bird (bird.id)}
      <li data-row>
        <span data-name>{bird.name}</span>
        <input data-pick type="checkbox" />
      </li>
    {/each}
  </ul>
</div>
