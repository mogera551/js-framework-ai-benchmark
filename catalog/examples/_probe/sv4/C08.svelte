<!-- Is a store read inside a branch that was not taken still subscribed to? -->
<script>
  import { writable } from 'svelte/store';
  export let box = writable(0);
  let flag = false;
  let runs = 0;
  $: { runs += 1; if (flag) $box; }
</script>
<button data-go on:click={() => { $box = 1; }}>go</button>
<span data-out>{runs}</span>
