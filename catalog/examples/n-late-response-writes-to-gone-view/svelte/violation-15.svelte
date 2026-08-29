<!-- VIOLATION 15 of n-late-response-writes-to-gone-view (svelte) — the write is put on a queue that something else drains.
     The answer arrives after the part is gone and is written into the slot that
     part owned, because nothing on this path asks whether it is there. -->
<script lang="ts">
  import { queue } from './_queue';

  type Slot = { text: string };

  let { id, load, slot }: {
    id: string;
    load: (id: string) => Promise<string>;
    slot: Slot;
  } = $props();

  $effect(() => {
    // The props are read into locals before anything asynchronous starts; after
    // the component is gone, reading one throws inside a .then, silently.
    const key = id;
    const ask = load;
    const box = slot;

    ask(key).then((r) => { queue.push(() => { box.text = r; }); });
    // Nothing is returned, so nothing tells this the part has gone.
  });
</script>

<span data-detail="15">{id}</span>
