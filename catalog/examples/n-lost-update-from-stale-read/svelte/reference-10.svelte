<!-- REFERENCE 10 of n-lost-update-from-stale-read (svelte) — the value is read inside untrack and kept.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
  import { untrack } from 'svelte';

  let count = $state(0);

  const bumpTwice = () => {
    count += 1;
    count += 1;
  };
</script>

<button data-btn="10" onclick={bumpTwice}>{count}</button>
