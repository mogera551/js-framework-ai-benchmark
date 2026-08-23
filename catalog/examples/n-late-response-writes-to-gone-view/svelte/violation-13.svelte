<!-- VIOLATION 13 of n-late-response-writes-to-gone-view (svelte) — the write is debounced past the removal.
     The answer arrives after the part is gone and is written into the slot that
     part owned, because nothing on this path asks whether it is there. -->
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

    let timer = 0;
    ask(key).then((r) => {
      clearTimeout(timer);
      timer = setTimeout(() => { box.text = r; }, 5) as unknown as number;
    });
    // Nothing is returned, so nothing tells this the part has gone.
  });
</script>

<span data-detail="13">{id}</span>
