<!-- VIOLATION 02 of n-subscription-outlives-view (svelte) — a timeout that re-arms itself.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    let id = 0;
    const again = () => { work(); id = setTimeout(again, 5) as unknown as number; };
    id = setTimeout(again, 5) as unknown as number;
    // Nothing is returned, so nothing stops it.
  });
</script>

<span data-ticker="02"></span>
