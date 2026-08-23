<!-- REFERENCE 04 of n-late-response-writes-to-gone-view (svelte) — the answer is awaited twice.
     The answer still arrives after the part is gone. The write is guarded on
     the path it actually takes, so nothing lands in the slot. -->
<script lang="ts">
  type Slot = { text: string };

  let { id, load, slot }: {
    id: string;
    load: (id: string) => Promise<string>;
    slot: Slot;
  } = $props();

  $effect(() => {
    // The props are read into locals before anything asynchronous starts. A
    // prop is a getter into the component, and after the component is gone
    // reading one throws — inside a .then, silently, so every violation looked
    // like it had written nothing at all.
    const key = id;
    const ask = load;
    const box = slot;

    let alive = true;
    void (async () => {
      const first = await ask(key);
      const second = await Promise.resolve(first + ' (checked)');
      if (alive) box.text = second;
    })();
    return () => { alive = false; };
  });
</script>

<span data-detail="04">{id}</span>
