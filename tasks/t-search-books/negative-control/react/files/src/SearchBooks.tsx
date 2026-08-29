// NOT A DELIVERABLE. The negative control for t-search-books in react: THE CHECK THAT AN
// ANSWER IS STILL THE ONE BEING WAITED FOR IS GONE, and nothing else is
// changed. Whatever comes back is written down, so the slower answer to the
// shorter term lands last and replaces the results the reader was waiting for.
// That is n-stale-response-overwrites-fresh exactly.
import { useRef, useState } from 'react';
import { search } from './lib/api';

export function SearchBooks() {
  const [term, setTerm] = useState('');
  const [answeredFor, setAnsweredFor] = useState('');
  const [status, setStatus] = useState('ready');
  const [results, setResults] = useState<string[]>([]);
  const asked = useRef(0);

  const ask = (next: string) => {
    setTerm(next);
    if (next === '') {
      asked.current += 1;
      setResults([]);
      setAnsweredFor('');
      setStatus('ready');
      return;
    }
    asked.current += 1;
    const mine = asked.current;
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
      <input data-term value={term} onChange={(e) => ask(e.target.value)} />
      <span data-for>{answeredFor}</span>
      <span data-status>{status}</span>
      <ul>
        {results.map((title) => <li key={title} data-result>{title}</li>)}
      </ul>
    </div>
  );
}
