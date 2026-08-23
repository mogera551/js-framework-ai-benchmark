<!-- REFERENCE 05 of n-stale-response-overwrites-fresh (svelte) — the sequence check is off by one.
     The check is made on the path the write actually takes, at the moment the
     answer arrives, so the interface settles on the most recently requested. -->
<script lang="ts">
  let seq = 0;

  let { query, load }: { query: string; load: (q: string) => Promise<string> } = $props();

  let text = $state('');

  $effect(() => {
    // The query is read here, so the effect re-runs when it changes; the
    // loader is captured because reading a prop after the part is gone throws.
    const q = query;
    const ask = load;

    seq += 1;
    const mine = seq;
    ask(q).then((r) => { if (mine === seq) text = r; });
  });
</script>

<span data-result="05">{text}</span>
