// The jobs page for react.
import { useEffect, useState } from 'react';
import { add, left, toggle, type Job } from './lib/jobs';
import { load, save } from './lib/sync';

export function Sync() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [fresh, setFresh] = useState('');
  const [status, setStatus] = useState('ready');
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    const held = load();
    if (held === null) { setStatus('the saved jobs could not be read'); return; }
    setJobs(held);
    setRemaining(left(held).length);
    setStatus('ready');
  }, []);

  const put = () => {
    setJobs((was) => {
      const next = add(was, fresh);
      setRemaining(left(next).length);
      return next;
    });
    setFresh('');
  };

  const mark = (id: string) => {
    setJobs((was) => {
      const next = toggle(was, id);
      setRemaining(left(next).length);
      return next;
    });
  };

  return (
    <div data-app>
      <input data-new value={fresh} onChange={(e) => setFresh(e.target.value)} />
      <button data-add onClick={put}>Add</button>
      <button data-save onClick={() => { save(jobs); setStatus('saved'); }}>Save</button>
      <button data-count onClick={() => setRemaining(left(jobs).length)}>Count</button>
      <span data-left>{remaining}</span>
      <span data-status>{status}</span>
      <ul>
        {jobs.map((job) => (
          <li key={job.id} data-row>
            <span data-text>{job.text}</span>
            {job.done && <span data-done>done</span>}
            <button data-toggle onClick={() => mark(job.id)}>Done</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
