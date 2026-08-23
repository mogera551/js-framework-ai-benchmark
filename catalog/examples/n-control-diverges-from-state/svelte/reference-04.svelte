<!-- REFERENCE 04 of n-control-diverges-from-state (svelte) — the sync is skipped while the control has focus, and it has focus.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let text = $state(value);
  let field: HTMLInputElement | undefined = $state();

  $effect(() => { field?.focus(); });
  $effect(() => { text = value; });
</script>

<input bind:this={field} data-field="04" bind:value={text} />
