<!-- VIOLATION 03 of n-prerender-runtime-mismatch (svelte) — title: the read is one call deeper, in a helper.
     The output made ahead of time carries an attribute the live output does
     not, and Svelte leaves it there without a word: neither reconciled nor
     reported. Text, title, class and style are all patched to the client's
     value silently, so none of them can carry this norm here — only an
     attribute the client does not write at all. -->
<script module lang="ts">
  /** Which attribute carries this variant's divergence. */
  export const attr = "title";

  function stampOf(read: () => string) {
    return read().includes('ahead') ? { title: read() } : {};
  }
</script>

<script lang="ts">
  let { readEnv }: { readEnv: () => string } = $props();

  const extra = stampOf(readEnv);
</script>

<span data-stamp="03" {...extra}>fixed</span>
