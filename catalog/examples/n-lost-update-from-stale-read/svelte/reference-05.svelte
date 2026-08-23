<!-- REFERENCE 05 of n-lost-update-from-stale-read (svelte) — a list whose two appends each start from the same earlier snapshot.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
  let items = $state<string[]>([]);

  const bumpTwice = () => {
    items = [...items, 'a'];
    items = [...items, 'b'];
  };
</script>

<button data-btn="05" onclick={bumpTwice}>{items.length}</button>
