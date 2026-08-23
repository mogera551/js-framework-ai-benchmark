<!-- REFERENCE 01 of n-lost-update-from-stale-read (svelte) — two writes computed from a value copied out first.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
  let count = $state(0);

  const bumpTwice = () => {
    count += 1;
    count += 1;
  };
</script>

<button data-btn="01" onclick={bumpTwice}>{count}</button>
