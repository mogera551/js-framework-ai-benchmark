<!-- REFERENCE 03 of n-lost-update-from-stale-read (svelte) — one helper called twice, closing over the value it captured.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
  let count = $state(0);

  const bumpTwice = () => {
    const inc = () => { count += 1; };
    inc();
    inc();
  };
</script>

<button data-btn="03" onclick={bumpTwice}>{count}</button>
