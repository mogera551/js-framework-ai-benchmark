<!-- VIOLATION 16 of n-prerender-runtime-mismatch (svelte) — title: the read is done by a getter on the object the markup reads.
     The output made ahead of time carries an attribute the live output does
     not, and Svelte leaves it there without a word: neither reconciled nor
     reported. -->
<script module lang="ts">
  /** Which attribute carries this variant's divergence. */
  export const attr = "title";
</script>

<script lang="ts">
  let { readEnv }: { readEnv: () => string } = $props();

  // Reading the property is what reads the environment, and nothing at the
  // reading site says so.
  const model = { get stamp() { return readEnv(); } };

  const extra = model.stamp.includes('ahead') ? { title: model.stamp } : {};
</script>

<span data-stamp="16" {...extra}>fixed</span>
