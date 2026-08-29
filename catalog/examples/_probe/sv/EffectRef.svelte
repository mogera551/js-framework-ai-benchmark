<!-- The reference as the fourteen actually ship it: the environment is read
     once the interface is live, so the two sides never disagree. Here only so
     the two shapes are read side by side under one protocol. -->
<script lang="ts">
  let { readEnv }: { readEnv: () => string } = $props();

  let stamp = $state('');

  $effect(() => { stamp = readEnv(); });
</script>

<span data-stamp="effect-ref" {...(stamp ? { title: stamp } : {})}>fixed</span>
