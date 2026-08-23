<!-- VIOLATION 14 of n-prerender-runtime-mismatch (svelte) — aria-label: the read is kept in a plain object made at setup.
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

  const held = { extra: readEnv().includes('ahead') ? { 'aria-label': readEnv() } : {} };
  const extra = held.extra;
</script>

<span data-stamp="14" {...extra}>fixed</span>
