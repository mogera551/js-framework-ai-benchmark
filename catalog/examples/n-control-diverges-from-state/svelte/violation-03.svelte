<!-- VIOLATION 03 of n-control-diverges-from-state (svelte) — the sync only happens while the control is empty.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let text = $state('');

  $effect(() => {
    if (!text) text = value;
  });
</script>

<input data-field="03" bind:value={text} />
