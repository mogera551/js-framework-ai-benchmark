<!-- VIOLATION 16 of n-late-response-writes-to-gone-view (svelte) — the guard is read when the request is made, not when the answer lands.
     The guard exists and is the right guard. It is consulted before the removal
     can have happened, so the answer is written into the slot. -->
<script lang="ts">
  type Slot = { text: string };

  let { id, load, slot }: {
    id: string;
    load: (id: string) => Promise<string>;
    slot: Slot;
  } = $props();

  $effect(() => {
    const key = id;
    const ask = load;
    const box = slot;

    let cancelled = false;
    const alive = !cancelled;   // read here, where it cannot yet be false
    ask(key).then((r) => { if (alive) box.text = r; });
    return () => { cancelled = true; };
  });
</script>

<span data-detail="16">{id}</span>
