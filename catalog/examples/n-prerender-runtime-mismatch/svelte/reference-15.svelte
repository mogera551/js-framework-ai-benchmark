<!-- REFERENCE 15 of n-prerender-runtime-mismatch (svelte) — title: the read is done by a comparator while a list is being ordered.
     The first output does not depend on the environment; the environment is
     read once the interface is live, so the two sides never disagree. -->
<script module lang="ts">
  /** Which attribute carries this variant's value. */
  export const attr = "title";
</script>

<script lang="ts">
  let { readEnv }: { readEnv: () => string } = $props();

  let stamp = $state('');

  $effect(() => {
    const rows = [{ label: 'y' }, { label: 'x' }];
    let seen = '';
    rows.sort((a, b) => { seen = readEnv(); return a.label.localeCompare(b.label); });
    stamp = seen;
  });
</script>

<span data-stamp="15" {...(stamp ? { "title": stamp } : {})}>fixed</span>
