<!-- REFERENCE 07 of n-subscription-outlives-view (svelte) — a window message listener.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    window.addEventListener('message', work);
    return () => { window.removeEventListener('message', work); };
  });
</script>

<span data-ticker="07"></span>
