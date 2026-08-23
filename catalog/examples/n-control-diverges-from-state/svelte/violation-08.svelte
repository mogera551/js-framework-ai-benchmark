<!-- VIOLATION 08 of n-control-diverges-from-state (svelte) — the sync updates a box nobody shows.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let mirror = $state(value);
  let text = $state(mirror);

  $effect(() => { mirror = value; });
</script>

<input data-field="08" bind:value={text} />
