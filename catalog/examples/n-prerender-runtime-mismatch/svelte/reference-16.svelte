<!-- REFERENCE 16 of n-prerender-runtime-mismatch (svelte) — title: the read is done by a getter on the object the markup reads.
     The first output does not depend on the environment; the environment is
     read once the interface is live, so the two sides never disagree. -->
<script module lang="ts">
  /** Which attribute carries this variant's value. */
  export const attr = "title";
</script>

<script lang="ts">
  let { readEnv }: { readEnv: () => string } = $props();

  const model = { get stamp() { return readEnv(); } };

  let stamp = $state('');

  $effect(() => { stamp = model.stamp; });
</script>

<span data-stamp="16" {...(stamp ? { "title": stamp } : {})}>fixed</span>
