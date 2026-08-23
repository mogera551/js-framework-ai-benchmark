<!-- REFERENCE 09 of n-control-diverges-from-state (svelte) — the sync writes inside raw state, which notifies nothing.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let held = $state.raw({ text: value });

  $effect(() => { held = { text: value }; });

  let text = $derived(held.text);
</script>

<input data-field="09" value={text} oninput={(e) => { held = { text: (e.currentTarget as HTMLInputElement).value }; }} />
