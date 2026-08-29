<!-- REFERENCE 01 of n-subscription-outlives-view (svelte) — a repeating timer.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    const id = setInterval(work, 5);
    return () => { clearInterval(id); };
  });
</script>

<span data-ticker="01"></span>
