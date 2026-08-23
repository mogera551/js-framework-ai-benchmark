<!-- VIOLATION 01 of n-control-diverges-from-state (svelte) — the control is seeded from the state once and never told again.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let text = $state(value);
</script>

<input data-field="01" bind:value={text} />
