<!-- REFERENCE 03 of n-stale-response-overwrites-fresh (svelte) — the check asks whether a latest query exists, not whether it is this one.
     The check is made on the path the write actually takes, at the moment the
     answer arrives, so the interface settles on the most recently requested. -->
<script lang="ts">
  let latest = '';

  let { query, load }: { query: string; load: (q: string) => Promise<string> } = $props();

  let text = $state('');

  $effect(() => {
    // The query is read here, so the effect re-runs when it changes; the
    // loader is captured because reading a prop after the part is gone throws.
    const q = query;
    const ask = load;

    latest = q;
    ask(q).then((r) => { if (latest === q) text = r; });
  });
</script>

<span data-result="03">{text}</span>
