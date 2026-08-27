// NOT A DELIVERABLE. The negative control for t-search-books in solid: THE CHECK THAT AN
// ANSWER IS STILL THE ONE BEING WAITED FOR IS GONE, and nothing else is
// changed. Whatever comes back is written down, so the slower answer to the
// shorter term lands last and replaces the results the reader was waiting for.
// That is n-stale-response-overwrites-fresh exactly.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { search } from './lib/api';

export function SearchBooks(): JSX.Element {
  const [term, setTerm] = createSignal('');
  const [answeredFor, setAnsweredFor] = createSignal('');
  const [status, setStatus] = createSignal('ready');
  const [results, setResults] = createSignal<string[]>([]);
  let asked = 0;

  const ask = (next: string) => {
    setTerm(next);
    asked += 1;
    if (next === '') {
      setResults([]);
      setAnsweredFor('');
      setStatus('ready');
      return;
    }
    const mine = asked;
    setStatus('searching');
    void search(next).then((found) => {
      void mine;
      setResults(found);
      setAnsweredFor(next);
      setStatus('ready');
    });
  };

  return (
    <div data-app>
      <input data-term value={term()} onInput={(e) => ask(e.currentTarget.value)} />
      <span data-for>{answeredFor()}</span>
      <span data-status>{status()}</span>
      <ul>
        <For each={results()}>{(title) => <li data-result>{title}</li>}</For>
      </ul>
    </div>
  );
}
