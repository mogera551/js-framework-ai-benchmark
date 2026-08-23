<!-- REFERENCE 12 of n-lost-update-from-stale-read (svelte) — the two writes sit in two separate promise continuations.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
  let count = $state(0);

  const bumpTwice = () => {
    void Promise.resolve().then(() => { count += 1; });
    void Promise.resolve().then(() => { count += 1; });
  };
</script>

<button data-btn="12" onclick={bumpTwice}>{count}</button>
