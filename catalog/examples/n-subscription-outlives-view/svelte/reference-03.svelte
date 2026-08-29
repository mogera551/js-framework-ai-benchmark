<!-- REFERENCE 03 of n-subscription-outlives-view (svelte) — a listener on the window.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    window.addEventListener('world:ping', work);
    return () => { window.removeEventListener('world:ping', work); };
  });
</script>

<span data-ticker="03"></span>
