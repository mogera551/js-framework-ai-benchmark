<!-- Fails inside a derived the markup reads. -->
<script lang="ts">
  const label = $derived.by((): string => { throw new Error('while producing this part'); });
</script>

<span data-boom>{label}</span>
