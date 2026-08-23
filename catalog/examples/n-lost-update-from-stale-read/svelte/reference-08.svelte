<!-- REFERENCE 08 of n-lost-update-from-stale-read (svelte) — the value comes from a snapshot of the held.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
  const held = $state({ count: 0 });

  const bumpTwice = () => {
    held.count += 1;
    held.count += 1;
  };
</script>

<button data-btn="08" onclick={bumpTwice}>{held.count}</button>
