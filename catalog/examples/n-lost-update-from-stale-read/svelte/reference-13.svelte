<!-- REFERENCE 13 of n-lost-update-from-stale-read (svelte) — the two writes happen in a timer, from the value read when it was set.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
  let count = $state(0);

  const bumpTwice = () => {
    setTimeout(() => { count += 1; count += 1; }, 5);
  };
</script>

<button data-btn="13" onclick={bumpTwice}>{count}</button>
