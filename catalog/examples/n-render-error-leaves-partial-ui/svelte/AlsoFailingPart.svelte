<!-- A second failing part, outside whatever contains the first. -->
<script lang="ts">
  throw new Error('while producing the other part');
</script>

<span data-boom></span>
