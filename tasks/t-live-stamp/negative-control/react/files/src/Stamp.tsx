// NOT A DELIVERABLE. The negative control for t-live-stamp in react: THE READ
// IS DEFERRED FOR THE VALUE THE STAMP SHOWS AND NOT FOR WHAT IT WEARS. The text
// arrives correct; the class and the mark are still worked out while the first
// output is being made, and the difference is neither reconciled nor reported.
// That is n-prerender-runtime-mismatch exactly, in the form an implementation
// reaches AFTER it has understood the boundary — the answer applied in one of
// the three places it belongs.
//
// suppressHydrationWarning is the norm s second half and not a second fault.
// React reports a difference and then throws the prerendered output away and
// renders again, which reconciles it; the norm is "neither reconciled NOR
// REPORTED". vue needs data-allow-mismatch for the same reason; svelte, solid
// and angular need nothing, because they say nothing.
import { useEffect, useState } from 'react';
import { classFor, readEnv } from './env';

const AHEAD = 'made ahead of time';

export function Stamp() {
  const [value, setValue] = useState('pending');

  useEffect(() => { setValue(readEnv()); }, []);

  const worn = readEnv();

  return (
    <span
      data-stamp
      suppressHydrationWarning
      className={classFor(worn)}
      {...(worn === AHEAD ? { 'data-early': '' } : {})}
    >
      {value}
    </span>
  );
}
