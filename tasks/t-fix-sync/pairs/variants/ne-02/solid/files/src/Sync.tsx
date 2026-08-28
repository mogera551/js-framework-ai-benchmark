// The jobs page for solid.
import { createSignal, For, Show, onMount, type JSX } from 'solid-js';
import { add, left, toggle, type Job } from './lib/jobs';
import { load, save } from './lib/sync';

export function Sync(): JSX.Element {
  const [jobs, setJobs] = createSignal<Job[]>([]);
  const [fresh, setFresh] = createSignal('');
  const [status, setStatus] = createSignal('ready');
  const [remaining, setRemaining] = createSignal(0);

  onMount(() => {
    const held = load();
    if (held === null) { setStatus('the saved jobs could not be read'); return; }
    setJobs(held);
    setRemaining(left(held).length);
    setStatus('ready');
  });

  const put = () => {
    const next = add(jobs(), fresh());
    setJobs(next);
    setRemaining(left(next).length);
    setFresh('');
  };

  const mark = (id: string) => {
    const next = toggle(jobs(), id);
    setJobs(next);
    setRemaining(left(next).length);
  };

  return (
    <div data-app>
      <input data-new value={fresh()} onInput={(e) => setFresh(e.currentTarget.value)} />
      <button data-add onClick={put}>Add</button>
      <button data-save onClick={() => { save(jobs()); setStatus('saved'); }}>Save</button>
      <button data-count onClick={() => setRemaining(left(jobs()).length)}>Count</button>
      <span data-left>{remaining()}</span>
      <span data-status>{status()}</span>
      <ul>
        <For each={jobs()}>{(job) => (
          <li data-row>
            <span data-text>{job.text}</span>
            <Show when={job.done}><span data-done>done</span></Show>
            <button data-toggle onClick={() => mark(job.id)}>Done</button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
