<!-- REFERENCE 04 of n-subscription-outlives-view (svelte) — a listener on the document.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    document.addEventListener('world:ping', work);
    return () => { document.removeEventListener('world:ping', work); };
  });
</script>

<span data-ticker="04"></span>
