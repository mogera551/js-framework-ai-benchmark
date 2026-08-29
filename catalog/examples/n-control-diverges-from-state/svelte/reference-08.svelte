<!-- REFERENCE 08 of n-control-diverges-from-state (svelte) — the sync updates a box nobody shows.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let mirror = $state(value);
  let text = $state(mirror);

  $effect(() => { mirror = value; text = value; });
</script>

<input data-field="08" bind:value={text} />
