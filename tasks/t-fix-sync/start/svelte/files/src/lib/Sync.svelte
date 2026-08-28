<!-- The jobs page for svelte. -->
<script lang="ts">
  import { add, left, toggle, type Job } from './jobs';
  import { load, save } from './sync';

  let jobs = $state<Job[]>([]);
  let fresh = $state('');
  let status = $state('ready');
  let remaining = $state(0);

  $effect(() => {
    const held = load();
    if (held === null) { status = 'the saved jobs could not be read'; return; }
    jobs = held;
    remaining = left(held).length;
    status = 'ready';
  });

  const writeFresh = (e: Event) => { fresh = (e.target as HTMLInputElement).value; };

  const put = () => {
    const next = add(jobs, fresh);
    jobs = next;
    remaining = left(next).length;
    fresh = '';
  };

  const mark = (id: string) => {
    const next = toggle(jobs, id);
    jobs = next;
    remaining = left(next).length;
  };
</script>

<div data-app>
  <input data-new value={fresh} oninput={writeFresh} />
  <button data-add onclick={put}>Add</button>
  <button data-save onclick={() => { save(jobs); status = 'saved'; }}>Save</button>
  <button data-count onclick={() => (remaining = left(jobs).length)}>Count</button>
  <span data-left>{remaining}</span>
  <span data-status>{status}</span>
  <ul>
    {#each jobs as job (job.id)}
      <li data-row>
        <span data-text>{job.text}</span>
        {#if job.done}<span data-done>done</span>{/if}
        <button data-toggle onclick={() => mark(job.id)}>Done</button>
      </li>
    {/each}
  </ul>
</div>
