<!-- VIOLATION 10 of n-control-diverges-from-state (svelte) — the control is filled imperatively on the first render only.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let field: HTMLInputElement | undefined = $state();
  const startedAt = value;

  $effect(() => {
    if (field) field.value = startedAt;
  });
</script>

<input bind:this={field} data-field="10" />
