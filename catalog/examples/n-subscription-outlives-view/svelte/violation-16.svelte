<!-- VIOLATION 16 of n-subscription-outlives-view (svelte) — an entry left in a registry that a shared pump walks.
     Started for this part of the interface and still running after it is gone. -->
<script lang="ts">
  import { pump } from './_surplus.svelte';

  let { onWork }: { onWork: () => void } = $props();

  $effect(() => {
    const work = onWork;
    pump.add(() => work());
    // and nothing ever takes it out again
  });
</script>

<span data-ticker="16"></span>
