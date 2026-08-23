<!-- REFERENCE 01 of n-control-diverges-from-state (svelte) — the control is seeded from the state once and never told again.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let text = $state(value);

  $effect(() => { text = value; });
</script>

<input data-field="01" bind:value={text} />
