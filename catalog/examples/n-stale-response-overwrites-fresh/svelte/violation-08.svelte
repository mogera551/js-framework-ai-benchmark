<!-- VIOLATION 08 of n-stale-response-overwrites-fresh (svelte) — the teardown the effect returns does something else entirely.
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

    // The teardown is right there, and spends itself on bookkeeping instead
    // of on saying that this request is no longer the current one.
    let served = 0;
    ask(q).then((r) => { served += 1; text = r; });
    return () => { served = 0; };
  });
</script>

<span data-result="08">{text}</span>
