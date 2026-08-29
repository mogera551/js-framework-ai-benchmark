<!-- VIOLATION 07 of n-control-diverges-from-state (svelte) — the sync reads the state inside untrack, so nothing makes it run again.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script lang="ts">
  import { untrack } from 'svelte';

  let { value }: { value: string } = $props();

  let text = $state(value);

  $effect(() => {
    text = untrack(() => value);
  });
</script>

<input data-field="07" bind:value={text} />
