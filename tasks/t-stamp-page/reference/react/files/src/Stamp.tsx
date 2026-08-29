// The reference implementation of t-stamp-page for react.
//
// THE FIRST OUTPUT DOES NOT DEPEND ON WHERE IT IS MADE. It says 'pending' and
// marks itself as not yet live, and it says that in both places — so the output
// made ahead of time and the output made live agree, and there is nothing to
// reconcile. The environment is read once the page is live, and the stamp then
// becomes what it says.
import { useEffect, useState } from 'react';
import { classFor, readEnv } from './env';

const PENDING = 'pending';
const AHEAD = 'made ahead of time';

export function Stamp() {
  const [value, setValue] = useState(PENDING);

  useEffect(() => { setValue(readEnv()); }, []);

  return (
    <span
      data-stamp
      className={classFor(value)}
      {...(value === AHEAD ? { 'data-early': '' } : {})}
    >
      {value}
    </span>
  );
}
