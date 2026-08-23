<!-- REFERENCE 03 of n-control-diverges-from-state (svelte) — the sync only happens while the control is empty.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let text = $state('');

  $effect(() => { text = value; });
</script>

<input data-field="03" bind:value={text} />
