<!-- VIOLATION 03 of n-stale-response-overwrites-fresh (svelte) — the check asks whether a latest query exists, not whether it is this one.
     The slow answer to the earlier question lands after the fast answer to the
     later one and replaces it, so the interface settles on data nobody asked for. -->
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
    ask(q).then((r) => { if (latest) text = r; });
    // Nothing is returned, so nothing marks this request as no longer current.
  });
</script>

<span data-result="03">{text}</span>
