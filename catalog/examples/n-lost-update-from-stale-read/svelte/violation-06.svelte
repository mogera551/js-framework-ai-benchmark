<!-- VIOLATION 06 of n-lost-update-from-stale-read (svelte) — a record whose two keys are each set from the same earlier snapshot.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
  let byKey = $state<Record<string, number>>({});

  const bumpTwice = () => {
    const seen = { ...byKey };
    byKey = { ...seen, a: 1 };
    byKey = { ...seen, b: 1 };
  };
</script>

<button data-btn="06" onclick={bumpTwice}>{Object.keys(byKey).length}</button>
