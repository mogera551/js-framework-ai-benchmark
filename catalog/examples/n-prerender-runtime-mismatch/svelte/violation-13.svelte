<!-- VIOLATION 13 of n-prerender-runtime-mismatch (svelte) — aria-label: the read is one call deeper, behind two helpers.
     The output made ahead of time carries an attribute the live output does
     not, and Svelte leaves it there without a word: neither reconciled nor
     reported. Text, title, class and style are all patched to the client's
     value silently, so none of them can carry this norm here — only an
     attribute the client does not write at all. -->
<script module lang="ts">
  /** Which attribute carries this variant's divergence. */
  export const attr = "aria-label";

  const decide = (read: () => string) => read().includes('ahead');
  function labelOf(read: () => string) {
    return decide(read) ? { 'aria-label': read() } : {};
  }
</script>

<script lang="ts">
  let { readEnv }: { readEnv: () => string } = $props();

  const extra = labelOf(readEnv);
</script>

<span data-stamp="13" {...extra}>fixed</span>
