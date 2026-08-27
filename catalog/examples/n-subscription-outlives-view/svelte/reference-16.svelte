<!-- REFERENCE 16 of n-subscription-outlives-view (svelte) — an entry left in a registry that a shared pump walks.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
  import { pump } from './_surplus.svelte';

  let { onWork }: { onWork: () => void } = $props();

  $effect(() => {
    const work = onWork;
    const entry = () => work();
    pump.add(entry);
    return () => { pump.delete(entry); };
  });
</script>

<span data-ticker="16"></span>
