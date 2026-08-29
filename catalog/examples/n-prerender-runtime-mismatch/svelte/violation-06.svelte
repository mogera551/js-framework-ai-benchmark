<!-- VIOLATION 06 of n-prerender-runtime-mismatch (svelte) — data-value: the read sits in the markup.
     The output made ahead of time carries an attribute the live output does
     not, and Svelte leaves it there without a word: neither reconciled nor
     reported. Text, title, class and style are all patched to the client's
     value silently, so none of them can carry this norm here — only an
     attribute the client does not write at all. -->
<script module lang="ts">
  /** Which attribute carries this variant's divergence. */
  export const attr = "data-value";
</script>

<script lang="ts">
  let { readEnv }: { readEnv: () => string } = $props();

  const extra = readEnv().includes('ahead') ? { 'data-value': readEnv() } : {};
</script>

<span data-stamp="06" {...extra}>fixed</span>
