<!-- REFERENCE 08 of n-lost-update-from-stale-read (svelte) — the value comes from a snapshot of the state.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
  const state = $state({ count: 0 });

  const bumpTwice = () => {
    state.count += 1;
    state.count += 1;
  };
</script>

<button data-btn="08" onclick={bumpTwice}>{state.count}</button>
