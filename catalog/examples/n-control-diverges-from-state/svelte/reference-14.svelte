<!-- REFERENCE 14 of n-control-diverges-from-state (svelte) — the sync is wired to an event that does not happen.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let text = $state(value);

  const resync = () => { text = value; };

  $effect(() => { text = value; });
</script>

<input data-field="14" bind:value={text} onfocus={resync} />
