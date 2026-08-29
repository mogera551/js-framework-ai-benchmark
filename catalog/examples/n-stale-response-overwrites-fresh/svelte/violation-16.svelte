<!-- VIOLATION 16 of n-stale-response-overwrites-fresh (svelte) — the check guards one of the two places the answer is written, and the view reads the other.
     The check is right and it is on the path it is on. The answer is written to
     two places and only one of them is behind it, so the stale answer reaches
     the screen through the other. -->
<script lang="ts">
  let { query, load }: { query: string; load: (q: string) => Promise<string> } = $props();

  let text = $state('');
  let mirror = $state('');

  $effect(() => {
    const q = query;
    const ask = load;

    let current = true;
    ask(q).then((r) => {
      mirror = r;                 // written whatever the check says
      if (current) text = r;      // and this one is behind it
    });
    return () => { current = false; };
  });
  void text;
</script>

<span data-result="16">{mirror}</span>
