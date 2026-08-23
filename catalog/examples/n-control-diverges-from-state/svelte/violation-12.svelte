<!-- VIOLATION 12 of n-control-diverges-from-state (svelte) — the record holding the control fills a key only when it is absent.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let store = $state<Record<string, string>>({ field: value });

  $effect(() => {
    const next = value;
    if (!('field' in store)) store = { ...store, field: next };
  });

  let text = $derived(store.field);
</script>

<input data-field="12" value={text} oninput={(e) => { store = { ...store, field: (e.currentTarget as HTMLInputElement).value }; }} />
