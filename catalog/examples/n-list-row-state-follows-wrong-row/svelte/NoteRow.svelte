<!-- A row that holds its own note. Used by the variants whose mistake is the key. -->
<script lang="ts">
  let { label }: { label: string } = $props();

  let note = $state('');
</script>

<li>
  <span data-label>{label}</span>
  <input data-note bind:value={note} />
</li>
