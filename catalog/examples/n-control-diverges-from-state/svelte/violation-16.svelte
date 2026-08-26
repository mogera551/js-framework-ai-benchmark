<!-- VIOLATION 16 of n-control-diverges-from-state (svelte) — the restore that belongs on the cancel path runs on every sync.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let text = $state(value);
  let typed = value;

  $effect(() => {
    text = value;
    text = typed;   // meant for the cancel path; run whatever happened
  });

  const write = (e: Event) => {
    typed = (e.target as HTMLInputElement).value;
    text = typed;
  };
</script>

<input data-field="16" value={text} oninput={write} />
