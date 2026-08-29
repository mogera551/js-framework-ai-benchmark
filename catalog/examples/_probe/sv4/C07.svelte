<!-- Does pushing to an array, without assigning it back, reach the screen? -->
<script>
  let items = ['a'];
</script>
<button data-go on:click={() => { items.push('b'); }}>go</button>
<span data-out>{items.join('')}</span>
