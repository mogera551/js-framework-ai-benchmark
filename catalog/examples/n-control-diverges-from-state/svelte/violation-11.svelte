<!-- VIOLATION 11 of n-control-diverges-from-state (svelte) — a did-mount flag lets the sync run exactly once.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let text = $state('');
  let mounted = false;

  $effect(() => {
    const next = value;
    if (!mounted) { mounted = true; text = next; }
  });
</script>

<input data-field="11" bind:value={text} />
