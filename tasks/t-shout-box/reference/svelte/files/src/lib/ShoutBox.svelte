<!-- The reference implementation of t-shout-box for svelte. -->
<script lang="ts">
  let message = $state('');

  const write = (e: Event) => { message = (e.target as HTMLInputElement).value; };
</script>

<div data-app>
  <input data-message value={message} oninput={write} />
  <span data-count>{message.length}</span>
  <button data-shout onclick={() => (message = message.toUpperCase())}>Shout</button>
  <button data-clear onclick={() => (message = '')}>Clear</button>
</div>
