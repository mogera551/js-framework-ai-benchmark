<!-- Does what is left over after the declared props change when they do? -->
<script>
  export let known = 'k';
  let seen = '';
  $: seen = Object.keys($$restProps).sort().join(',') || '(none)';
  void known;
</script>
<span data-out>{seen}</span>
