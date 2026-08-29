<!-- VIOLATION 15 of n-lost-update-from-stale-read (svelte) — the writes go through a helper that drops a repeat.
     Both updates are computed from the same earlier read, so both ask for the
     same value, so the helper takes them for one and the second is dropped. -->
<script lang="ts">
  let count = $state(0);
  let last: number | null = null;

  /** Skip a write that asks for what was last asked for. */
  const write = (v: number) => {
    if (last === v) return;
    last = v;
    count = v;
  };

  const bumpTwice = () => { const at = count; write(at + 1); write(at + 1); };
</script>

<button data-btn="15" onclick={bumpTwice}>{count}</button>
