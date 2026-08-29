<!-- VIOLATION 02 of n-control-diverges-from-state (svelte) — the sync runs once and marks itself done.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let text = $state(value);
  let synced = false;

  $effect(() => {
    if (synced) return;
    synced = true;
    text = value;
  });
</script>

<input data-field="02" bind:value={text} />
