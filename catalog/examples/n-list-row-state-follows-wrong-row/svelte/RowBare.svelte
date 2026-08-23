<!-- A row whose note lives only in the DOM node, so what survives a reorder is
     whatever Svelte leaves at that position. -->
<script lang="ts">
  let { label }: { label: string } = $props();
</script>

<li>
  <span data-label>{label}</span>
  <input data-note />
</li>
