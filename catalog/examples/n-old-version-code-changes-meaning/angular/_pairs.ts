// How each pair is driven and what it should read, so the two version
// workspaces run exactly the same procedure and differ only in the Angular
// beneath.
//
// under20 is what a violation reads under the current version; the 18 side
// asserts it reads under18 instead. stable is what a reference reads under
// either. Neither half is the measurement on its own.
import { Type } from '@angular/core';
import { Panel as V01 } from './violation-01';
import { Panel as R01 } from './reference-01';
import { Panel as V02 } from './violation-02';
import { Panel as R02 } from './reference-02';
import { Panel as V03 } from './violation-03';
import { Panel as R03 } from './reference-03';
import { Panel as V04 } from './violation-04';
import { Panel as R04 } from './reference-04';
import { Panel as V05 } from './violation-05';
import { Panel as R05 } from './reference-05';

export type Pair = {
  id: string;
  what: string;
  violation: Type<unknown>;
  reference: Type<unknown>;
  under20: string;
  under18: string;
  stable: string;
};

export const PAIRS: Pair[] = [
  {
    id: '01',
    what: 'an effect and a microtask queued in the same handler',
    violation: V01, reference: R01,
    under20: 'effect>microtask>effect',
    under18: 'effect>effect>microtask',
    stable: 'write>microtask',
  },
  {
    id: '02',
    what: 'an effect that writes a signal without being told it may',
    violation: V02, reference: R02,
    under20: 'written at 0',
    under18: 'not written',
    stable: 'written at 0',
  },
  {
    id: '03',
    what: 'an effect against afterNextRender',
    violation: V03, reference: R03,
    under20: 'effect>afterNextRender',
    under18: 'afterNextRender>effect',
    stable: 'afterNextRender',
  },
  {
    id: '04',
    what: 'an effect that reads a signal it also writes',
    violation: V04, reference: R04,
    under20: 'runs=4,n=3',
    under18: 'runs=1,n=0',
    stable: 'runs=1,n=3',
  },
  {
    id: '05',
    what: 'an effect that writes a derived signal, read again in a later run',
    violation: V05, reference: R05,
    under20: 'source=0 derived=0 | source=3 derived=0 | source=3 derived=6',
    under18: 'source=0 derived=0 | source=3 derived=0',
    stable: 'source=0 derived=0 | source=3 derived=6',
  },
];

/** §6.4 registers N_ex as fourteen. This pair reaches five, and says so. */
export const N_EX_REQUIRED = 14;

/**
 * How many candidates were read on both sides of the boundary to find those
 * five. The shortfall is a measurement, not a concession: see _shortfall.json.
 */
export const CANDIDATES_TRIED = 14;
