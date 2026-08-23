<!-- VIOLATION 10 of n-lost-update-from-stale-read (svelte) — the value is read inside untrack and kept.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
  import { untrack } from 'svelte';

  let count = $state(0);

  const bumpTwice = () => {
    const seen = untrack(() => count);
    count = seen + 1;
    count = seen + 1;
  };
</script>

<button data-btn="10" onclick={bumpTwice}>{count}</button>
