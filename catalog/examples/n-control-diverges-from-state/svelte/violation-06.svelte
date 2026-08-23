<!-- VIOLATION 06 of n-control-diverges-from-state (svelte) — a guard against shrinking the field locks the state out.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let text = $state('');
  let shownLength = 0;

  $effect(() => {
    const next = value;
    if (next.length > shownLength) { text = next; shownLength = next.length; }
  });
</script>

<input data-field="06" bind:value={text} oninput={() => { shownLength = text.length; }} />
