<!-- VIOLATION 13 of n-control-diverges-from-state (svelte) — the guard against clobbering an edit never lets the state back in.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let text = $state(value);
  let previous = value;

  $effect(() => {
    const next = value;
    if (text === previous) text = next;
    previous = next;
  });
</script>

<input data-field="13" bind:value={text} />
