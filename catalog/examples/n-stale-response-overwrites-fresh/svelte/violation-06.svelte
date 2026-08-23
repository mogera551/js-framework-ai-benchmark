<!-- VIOLATION 06 of n-stale-response-overwrites-fresh (svelte) — the check is made when the request is sent, not when the answer arrives.
     The slow answer to the earlier question lands after the fast answer to the
     later one and replaces it, so the interface settles on data nobody asked for. -->
<script lang="ts">
  let { query, load }: { query: string; load: (q: string) => Promise<string> } = $props();

  let text = $state('');

  $effect(() => {
    // The query is read here, so the effect re-runs when it changes; the
    // loader is captured because reading a prop after the part is gone throws.
    const q = query;
    const ask = load;

    let current = true;
    const stillHere = current;
    ask(q).then((r) => { if (stillHere) text = r; });
    return () => { current = false; };
  });
</script>

<span data-result="06">{text}</span>
