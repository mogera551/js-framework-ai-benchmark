<!-- A part that reads the total it is handed once and keeps that. The value
     arriving is live; what this does with it is not. -->
<script lang="ts">
  let { id, total }: { id: string; total: number } = $props();

  const held = total;
</script>

<span data-total={id}>{held}</span>
