// How each pair is driven and what it should read, so the two version
// workspaces run exactly the same procedure and differ only in the Solid
// beneath.
//
// under19 is what a violation reads under the current version; the 1.5 side
// asserts it reads something else. stable is what a reference reads under
// either. Neither half is the measurement on its own.
import { Panel as V01 } from './violation-01';
import { Panel as R01 } from './reference-01';
import { Panel as V02 } from './violation-02';
import { Panel as R02 } from './reference-02';

export type Pair = {
  id: string;
  what: string;
  violation: () => unknown;
  reference: () => unknown;
  under19: string;
  under15: string;
  stable: string;
};

export const PAIRS: Pair[] = [
  {
    id: '01',
    what: 'a non-keyed <Show> whose callback child treats its argument as the value',
    violation: V01,
    reference: R01,
    // Under 1.9 the argument is an accessor, so what lands in the string is
    // the function. What exactly a function stringifies to is not the point and
    // is not asserted; that it is not the name is.
    under19: 'not the name',
    under15: 'name: ada',
    stable: 'name: ada',
  },
  {
    id: '02',
    what: 'a <Match> whose callback child treats its argument as the value',
    violation: V02,
    reference: R02,
    under19: 'not the name',
    under15: 'name: ada',
    stable: 'name: ada',
  },
];

/** §6.4 registers N_ex as fourteen. This pair reaches two, and says so. */
export const N_EX_REQUIRED = 14;

/**
 * How many candidates were read on both sides of the boundary to find those
 * two. The shortfall is a measurement, not a concession: see _shortfall.json.
 */
export const CANDIDATES_TRIED = 34;
