<!-- REFERENCE 11 of n-prerender-runtime-mismatch (svelte) — aria-label.
     The first output does not depend on the environment; the environment is
     read once the interface is live, so the two sides never disagree and there
     is nothing for Svelte to leave behind. -->
<script module lang="ts">
  /** Which attribute carries this variant's value. */
  export const attr = "aria-label";
</script>

<script lang="ts">
  let { readEnv }: { readEnv: () => string } = $props();

  let stamp = $state('');

  $effect(() => { stamp = readEnv(); });
</script>

<span data-stamp="11" {...(stamp ? { "aria-label": stamp } : {})}>fixed</span>
