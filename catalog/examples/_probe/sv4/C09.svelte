<!-- Does a value derived by a reactive statement stay where a handler put it? -->
<script>
  let a = 1;
  let doubled;
  $: doubled = a * 2;
</script>
<button data-go on:click={() => { doubled = 99; }}>go</button>
<span data-out>{doubled}</span>
