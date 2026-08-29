<!-- REFERENCE 15 of n-lost-update-from-stale-read (svelte) — the writes go through a helper that drops a repeat.
     Each update is expressed against whatever the value is when it is applied,
     so the helper is handed two different things and both land. -->
<script lang="ts">
  let count = $state(0);
  let last: ((p: number) => number) | null = null;

  /** Skip a write that asks for what was last asked for. */
  const write = (f: (p: number) => number) => {
    if (last === f) return;
    last = f;
    count = f(count);
  };

  const bumpTwice = () => { write((p) => p + 1); write((p) => p + 1); };
</script>

<button data-btn="15" onclick={bumpTwice}>{count}</button>
