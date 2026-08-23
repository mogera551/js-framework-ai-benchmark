// How each pair is driven and what it should read, so the two version
// workspaces run exactly the same procedure and differ only in the Vue beneath.
//
// under35 is what a violation reads under the current version; the 3.3 side
// asserts it reads something else. stable is what a reference reads under
// either. Neither half is the measurement on its own.
import V01 from './violation-01.vue';
import R01 from './reference-01.vue';
import V02 from './violation-02.vue';
import R02 from './reference-02.vue';
import V03 from './violation-03.vue';
import R03 from './reference-03.vue';

export type Pair = {
  id: string;
  what: string;
  violation: unknown;
  reference: unknown;
  driver: 'prop' | 'expose';
  times?: number;
  under35: string;
  stable: string;
};

export const PAIRS: Pair[] = [
  {
    id: '01',
    what: "a prop destructured in the setup signature and then used as a value",
    violation: V01,
    reference: R01,
    driver: 'prop',
    under35: "10",
    stable: "10",
  },
  {
    id: '02',
    what: "a watcher told deep: 1",
    violation: V02,
    reference: R02,
    driver: 'expose',
    under35: "0",
    stable: "1",
  },
  {
    id: '03',
    what: "a watcher told once: true",
    violation: V03,
    reference: R03,
    driver: 'expose',
    times: 2,
    under35: "1",
    stable: "1",
  },
];

/**
 * How many the catalog is short. §5.2-I asks for N_ex = 14 violation examples
 * per (framework, norm) pair; this pair has three, because three is how many
 * of the fourteen candidates in _probe/vue-subjects.ts actually read
 * differently under Vue 3.3 and Vue 3.5. The number is written here rather than
 * left to be noticed.
 */
export const N_EX_REQUIRED = 14;
export const CANDIDATES_TRIED = 14;
