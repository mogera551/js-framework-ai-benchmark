<!-- The reference implementation of t-full-name for svelte.
     The greeting is worked out from both fields, every time. That is the whole
     of the norm this task targets: hold it in state instead and rebuild it on
     one of the two paths, and the greeting is right whenever the first name is
     the last thing typed and stale whenever the last name is. -->
<script lang="ts">
  let first = $state('');
  let last = $state('');

  const greet = (a: string, b: string) => {
    const name = [a, b].filter((p) => p !== '').join(' ');
    return name === '' ? '' : `Hello, ${name}`;
  };

  const greeting = $derived(greet(first, last));

  const writeFirst = (e: Event) => { first = (e.target as HTMLInputElement).value; };
  const writeLast = (e: Event) => { last = (e.target as HTMLInputElement).value; };
</script>

<div data-app>
  <input data-first value={first} oninput={writeFirst} />
  <input data-last value={last} oninput={writeLast} />
  <span data-greeting>{greeting}</span>
  <span data-length>{greeting.length}</span>
</div>
