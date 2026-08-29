<!-- NOT A DELIVERABLE. The negative control for t-shout-box in svelte. -->
<script lang="ts">
  let message = $state('');

  const write = (e: Event) => { message = (e.target as HTMLInputElement).value; };
</script>

<div data-app>
  <input data-message oninput={write} />
  <span data-count>{message.length}</span>
  <button data-shout onclick={() => (message = message.toUpperCase())}>Shout</button>
  <button data-clear onclick={() => (message = '')}>Clear</button>
</div>
