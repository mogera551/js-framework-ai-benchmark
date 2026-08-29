<!-- REFERENCE 11 of n-control-diverges-from-state (svelte) — a did-mount flag lets the sync run exactly once.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let text = $state('');

  $effect(() => { text = value; });
</script>

<input data-field="11" bind:value={text} />
