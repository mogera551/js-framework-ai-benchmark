<!-- VIOLATION 04 of n-control-diverges-from-state (svelte) — the sync is skipped while the control has focus, and it has focus.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let text = $state(value);
  let field: HTMLInputElement | undefined = $state();

  $effect(() => { field?.focus(); });
  $effect(() => {
    const next = value;
    if (document.activeElement !== field) text = next;
  });
</script>

<input bind:this={field} data-field="04" bind:value={text} />
