// The canary. Not a candidate: this exists so a reading that says "the two
// versions agree about everything" has to first show it can tell them apart.
// If the aliases in _solid15/vitest.config.ts ever stop biting, both sides load
// the same Solid and every candidate agrees for a reason that has nothing to do
// with the frameworks. That has happened four times in this audit under other
// names, so it is checked rather than trusted.
//
// Solid exports no VERSION from this entry point in either version - that was
// tried first and read empty on both sides, which is exactly the kind of
// agreement this file exists to catch. What does differ is the shape of DEV:
// 1.5 carries hashValue and serializeGraph on it for the old debugger, and 1.9
// carries hooks instead. It is the runtime THIS COMPONENT loaded that is asked,
// not the one the test file loaded, which is the thing that could differ.
import { DEV } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const dev = DEV as unknown as Record<string, unknown> | undefined;
  const era = !dev ? 'no DEV (not a development build)'
    : 'hashValue' in dev ? '1.5-era'
    : 'hooks' in dev ? '1.9-era'
    : 'unrecognised';
  return <span data-out>{era + ' [' + (dev ? Object.keys(dev).sort().join(',') : '') + ']'}</span>;
}
