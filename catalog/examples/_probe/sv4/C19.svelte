<!-- Is the bag of all props writable from inside? -->
<script>
  let note = 'not tried';
  const write = () => {
    try { $$props.extra = 'written'; note = String($$props.extra); }
    catch (e) { note = 'refused: ' + e.message.slice(0, 40); }
  };
</script>
<button data-go on:click={write}>go</button>
<span data-out>{note}</span>
