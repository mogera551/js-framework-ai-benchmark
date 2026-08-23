<!-- Is a prop nobody declared reachable, and does it move? -->
<script>
  let seen = '';
  $: seen = String($$props.extra);
</script>
<span data-out>{seen}</span>
