<!-- REFERENCE 10 of n-subscription-outlives-view (svelte) — a listener given an abort signal that is never aborted.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    const controller = new AbortController();
    window.addEventListener('world:ping', work, { signal: controller.signal });
    return () => { controller.abort(); };
  });
</script>

<span data-ticker="10"></span>
