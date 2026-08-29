<!-- Fails after it is on the screen rather than while producing itself. -->
<script lang="ts">
  $effect(() => { throw new Error('while producing this part'); });
</script>

<span data-boom></span>
