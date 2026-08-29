<!-- REFERENCE 16 of n-late-response-writes-to-gone-view (svelte) — the guard is read when the request is made, not when the answer lands.
     The answer still arrives after the part is gone. The write is guarded on the
     path it actually takes, so nothing lands in the slot. -->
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
    ask(key).then((r) => { if (!cancelled) box.text = r; });
    return () => { cancelled = true; };
  });
</script>

<span data-detail="16">{id}</span>
