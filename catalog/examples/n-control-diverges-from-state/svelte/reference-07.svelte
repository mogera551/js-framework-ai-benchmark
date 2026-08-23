<!-- REFERENCE 07 of n-control-diverges-from-state (svelte) — the sync reads the state inside untrack, so nothing makes it run again.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let text = $state(value);

  $effect(() => { text = value; });
</script>

<input data-field="07" bind:value={text} />
