<!-- REFERENCE 07 of n-lost-update-from-stale-read (svelte) — the value is destructured out of a state object.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
  const state = $state({ count: 0 });

  const bumpTwice = () => {
    state.count += 1;
    state.count += 1;
  };
</script>

<button data-btn="07" onclick={bumpTwice}>{state.count}</button>
