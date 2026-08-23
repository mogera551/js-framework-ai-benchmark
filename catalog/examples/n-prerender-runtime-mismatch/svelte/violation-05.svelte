<!-- VIOLATION 05 of n-prerender-runtime-mismatch (svelte) — title: the read is done by a function the markup is handed.
     The output made ahead of time carries an attribute the live output does
     not, and Svelte leaves it there without a word: neither reconciled nor
     reported. Text, title, class and style are all patched to the client's
     value silently, so none of them can carry this norm here — only an
     attribute the client does not write at all. -->
<script module lang="ts">
  /** Which attribute carries this variant's divergence. */
  export const attr = "title";
</script>

<script lang="ts">
  let { readEnv }: { readEnv: () => string } = $props();

  const decide = () => (readEnv().includes('ahead') ? { title: readEnv() } : {});
  const extra = decide();
</script>

<span data-stamp="05" {...extra}>fixed</span>
