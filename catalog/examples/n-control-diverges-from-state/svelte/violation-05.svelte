<!-- VIOLATION 05 of n-control-diverges-from-state (svelte) — an edited-by-hand flag is raised and never lowered.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let text = $state(value);
  let edited = $state(false);

  $effect(() => {
    const next = value;
    if (!edited) text = next;
  });
</script>

<input data-field="05" bind:value={text} oninput={() => { edited = true; }} />
