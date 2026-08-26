<!-- REFERENCE 15 of n-control-diverges-from-state (svelte) — the state reaches the control through a container built once at mount.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  const box = $derived({ value });

  let text = $state(value);

  $effect(() => { text = box.value; });
</script>

<input data-field="15" bind:value={text} />
