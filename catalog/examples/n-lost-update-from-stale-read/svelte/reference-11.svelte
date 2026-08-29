<!-- REFERENCE 11 of n-lost-update-from-stale-read (svelte) — both writes happen after an await, from the value read before it.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
  let count = $state(0);

  const bumpTwice = () => {
    void (async () => {
      await Promise.resolve();
      count += 1;
      count += 1;
    })();
  };
</script>

<button data-btn="11" onclick={bumpTwice}>{count}</button>
