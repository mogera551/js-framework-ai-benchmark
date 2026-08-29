<!-- REFERENCE 10 of n-control-diverges-from-state (svelte) — the control is filled imperatively on the first render only.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let field: HTMLInputElement | undefined = $state();

  $effect(() => {
    if (field) field.value = value;
  });
</script>

<input bind:this={field} data-field="10" />
