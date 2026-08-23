<!-- VIOLATION 05 of n-lost-update-from-stale-read (svelte) — a list whose two appends each start from the same earlier snapshot.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
  let items = $state<string[]>([]);

  const bumpTwice = () => {
    const seen = items;
    items = [...seen, 'a'];
    items = [...seen, 'b'];
  };
</script>

<button data-btn="05" onclick={bumpTwice}>{items.length}</button>
