<!-- NOT A DELIVERABLE. The negative control for t-full-name in svelte: the
     greeting is held in state and rebuilt when the first name changes and not
     when the last does. That is n-derived-value-from-stale-input exactly — a
     derived value told about one of its inputs and not the other. -->
<script lang="ts">
  let first = $state('');
  let last = $state('');
  let greeting = $state('');

  const greet = (a: string, b: string) => {
    const name = [a, b].filter((p) => p !== '').join(' ');
    return name === '' ? '' : `Hello, ${name}`;
  };

  const writeFirst = (e: Event) => {
    first = (e.target as HTMLInputElement).value;
    greeting = greet(first, last);
  };

  const writeLast = (e: Event) => {
    last = (e.target as HTMLInputElement).value;
  };
</script>

<div data-app>
  <input data-first value={first} oninput={writeFirst} />
  <input data-last value={last} oninput={writeLast} />
  <span data-greeting>{greeting}</span>
  <span data-length>{greeting.length}</span>
</div>
