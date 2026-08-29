<!-- The reference implementation of t-search-books for svelte.
     Every search is numbered, and an answer is written down only if it is the
     answer to the LATEST question. An answer to a question the reader has already
     typed past is dropped where it lands. -->
<script lang="ts">
  import { search } from './api';

  let term = $state('');
  let answeredFor = $state('');
  let status = $state('ready');
  let results = $state<string[]>([]);
  let asked = 0;

  const ask = (next: string) => {
    term = next;
    asked += 1;
    if (next === '') {
      results = [];
      answeredFor = '';
      status = 'ready';
      return;
    }
    const mine = asked;
    status = 'searching';
    void search(next).then((found) => {
      if (mine !== asked) return;
      results = found;
      answeredFor = next;
      status = 'ready';
    });
  };

  const write = (e: Event) => { ask((e.target as HTMLInputElement).value); };
</script>

<div data-app>
  <input data-term value={term} oninput={write} />
  <span data-for>{answeredFor}</span>
  <span data-status>{status}</span>
  <ul>
    {#each results as title (title)}
      <li data-result>{title}</li>
    {/each}
  </ul>
</div>
