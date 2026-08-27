<!-- VIOLATION 15 of n-prerender-runtime-mismatch (svelte) — title: the read is done by a comparator while a list is being ordered.
     The output made ahead of time carries an attribute the live output does
     not, and Svelte leaves it there without a word: neither reconciled nor
     reported. -->
<script module lang="ts">
  /** Which attribute carries this variant's divergence. */
  export const attr = "title";
</script>

<script lang="ts">
  let { readEnv }: { readEnv: () => string } = $props();

  const ordered = () => {
    const rows = [{ label: 'y' }, { label: 'x' }];
    let seen = '';
    rows.sort((a, b) => { seen = readEnv(); return a.label.localeCompare(b.label); });
    return seen;
  };

  const seen = ordered();
  const extra = seen.includes('ahead') ? { title: seen } : {};
</script>

<span data-stamp="15" {...extra}>fixed</span>
