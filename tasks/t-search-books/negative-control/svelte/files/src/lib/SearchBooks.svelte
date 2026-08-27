<!-- NOT A DELIVERABLE. The negative control for t-search-books in svelte: THE CHECK THAT AN
     ANSWER IS STILL THE ONE BEING WAITED FOR IS GONE, and nothing else is
     changed. Whatever comes back is written down, so the slower answer to the
     shorter term lands last and replaces the results the reader was waiting for.
     That is n-stale-response-overwrites-fresh exactly. -->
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
      void mine;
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
