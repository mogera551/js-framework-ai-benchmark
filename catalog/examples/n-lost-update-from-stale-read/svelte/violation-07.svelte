<!-- VIOLATION 07 of n-lost-update-from-stale-read (svelte) — the value is destructured out of a state object.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
  const state = $state({ count: 0 });

  const bumpTwice = () => {
    // Destructuring a state object hands back a plain number, and the
    // connection to the object goes with it.
    const { count } = state;
    state.count = count + 1;
    state.count = count + 1;
  };
</script>

<button data-btn="07" onclick={bumpTwice}>{state.count}</button>
