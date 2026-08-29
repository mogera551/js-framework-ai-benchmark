<!-- REFERENCE 16 of n-stale-response-overwrites-fresh (svelte) — the check guards one of the two places the answer is written, and the view reads the other.
     The check is made on the path the write actually takes, at the moment the
     answer arrives, so the interface settles on the most recently requested. -->
<script lang="ts">
  let { query, load }: { query: string; load: (q: string) => Promise<string> } = $props();

  let text = $state('');
  let mirror = $state('');

  $effect(() => {
    const q = query;
    const ask = load;

    let current = true;
    ask(q).then((r) => {
      if (!current) return;
      mirror = r;
      text = r;
    });
    return () => { current = false; };
  });
  void text;
</script>

<span data-result="16">{mirror}</span>
