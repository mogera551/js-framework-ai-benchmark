<!-- REFERENCE 12 of n-control-diverges-from-state (svelte) — the record holding the control fills a key only when it is absent.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script lang="ts">
  import { untrack } from 'svelte';

  let { value }: { value: string } = $props();

  let store = $state<Record<string, string>>({ field: value });

  $effect(() => {
    const next = value;
    store = { ...untrack(() => store), field: next };
  });

  let text = $derived(store.field);
</script>

<input data-field="12" value={text} oninput={(e) => { store = { ...store, field: (e.currentTarget as HTMLInputElement).value }; }} />
