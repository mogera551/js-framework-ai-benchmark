<!-- Does writing over a prop from inside survive, and is the parent told? -->
<script>
  export let value = 'from parent';
  let runs = 0;
  $: { value; runs += 1; }
</script>
<button data-go on:click={() => { value = 'from inside'; }}>go</button>
<span data-out>{value}:{runs}</span>
