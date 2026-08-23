<!-- The rewrite eslint-plugin-svelte asks for on the references of
     n-prerender-runtime-mismatch: prefer-writable-derived says a $state written
     by an $effect should be a $derived. This is that rewrite. The question is
     whether it is still a reference — whether the prerendered output and the
     live one still agree — or whether the lint's advice puts the mismatch back. -->
<script lang="ts">
  let { readEnv }: { readEnv: () => string } = $props();

  const stamp = $derived(readEnv());
</script>

<span data-stamp="derived-ref" {...(stamp ? { title: stamp } : {})}>fixed</span>
