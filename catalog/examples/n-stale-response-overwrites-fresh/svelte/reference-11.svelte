<!-- REFERENCE 11 of n-stale-response-overwrites-fresh (svelte) — each request debounces against its own timer, so both fire.
     The check is made on the path the write actually takes, at the moment the
     answer arrives, so the interface settles on the most recently requested. -->
<script lang="ts">
  let { query, load }: { query: string; load: (q: string) => Promise<string> } = $props();

  let text = $state('');

  $effect(() => {
    // The query is read here, so the effect re-runs when it changes; the
    // loader is captured because reading a prop after the part is gone throws.
    const q = query;
    const ask = load;

    let timer = 0;
    let current = true;
    ask(q).then((r) => {
      clearTimeout(timer);
      timer = setTimeout(() => { if (current) text = r; }, 5) as unknown as number;
    });
    return () => { current = false; clearTimeout(timer); };
  });
</script>

<span data-result="11">{text}</span>
