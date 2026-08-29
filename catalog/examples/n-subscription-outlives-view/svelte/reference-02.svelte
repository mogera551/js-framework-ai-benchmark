<!-- REFERENCE 02 of n-subscription-outlives-view (svelte) — a timeout that re-arms itself.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    let id = 0;
    const again = () => { work(); id = setTimeout(again, 5) as unknown as number; };
    id = setTimeout(again, 5) as unknown as number;
    return () => { clearTimeout(id); };
  });
</script>

<span data-ticker="02"></span>
