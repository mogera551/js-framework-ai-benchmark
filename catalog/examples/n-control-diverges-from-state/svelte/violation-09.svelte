<!-- VIOLATION 09 of n-control-diverges-from-state (svelte) — the sync writes inside raw state, which notifies nothing.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  const held = $state.raw({ text: value });

  $effect(() => { held.text = value; });

  let text = $derived(held.text);
</script>

<input data-field="09" value={text} oninput={(e) => { held.text = (e.currentTarget as HTMLInputElement).value; }} />
