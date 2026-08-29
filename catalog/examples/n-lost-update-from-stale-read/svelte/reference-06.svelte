<!-- REFERENCE 06 of n-lost-update-from-stale-read (svelte) — a record whose two keys are each set from the same earlier snapshot.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
  let byKey = $state<Record<string, number>>({});

  const bumpTwice = () => {
    byKey = { ...byKey, a: 1 };
    byKey = { ...byKey, b: 1 };
  };
</script>

<button data-btn="06" onclick={bumpTwice}>{Object.keys(byKey).length}</button>
