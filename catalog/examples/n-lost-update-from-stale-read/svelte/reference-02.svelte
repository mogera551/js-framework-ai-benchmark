<!-- REFERENCE 02 of n-lost-update-from-stale-read (svelte) — a loop applying one update per item from the same copy.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
  let count = $state(0);

  const bumpTwice = () => {
    ['a', 'b'].forEach(() => { count += 1; });
  };
</script>

<button data-btn="02" onclick={bumpTwice}>{count}</button>
