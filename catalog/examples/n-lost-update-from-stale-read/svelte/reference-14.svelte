<!-- REFERENCE 14 of n-lost-update-from-stale-read (svelte) — the second write is queued as a microtask that reads the same value.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
  let count = $state(0);

  const bumpTwice = () => {
    const bump = () => { count += 1; };
    bump();
    queueMicrotask(bump);
  };
</script>

<button data-btn="14" onclick={bumpTwice}>{count}</button>
