<!-- VIOLATION 12 of n-prerender-runtime-mismatch (svelte) — aria-label: the read happens once per item while building a list.
     The output made ahead of time carries an attribute the live output does
     not, and Svelte leaves it there without a word: neither reconciled nor
     reported. Text, title, class and style are all patched to the client's
     value silently, so none of them can carry this norm here — only an
     attribute the client does not write at all. -->
<script module lang="ts">
  /** Which attribute carries this variant's divergence. */
  export const attr = "aria-label";
</script>

<script lang="ts">
  let { readEnv }: { readEnv: () => string } = $props();

  const extra = [readEnv()]
    .filter((s) => s.includes('ahead'))
    .reduce<Record<string, string>>((acc, s) => ({ ...acc, 'aria-label': s }), {});
</script>

<span data-stamp="12" {...extra}>fixed</span>
