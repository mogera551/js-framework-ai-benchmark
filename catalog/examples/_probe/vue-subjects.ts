// Candidate subjects for n-old-version-code-changes-meaning (vue), read by
// both version workspaces. Generated beside the .vue files in ./vue-subjects/.
//
// A candidate says how it is driven and how it is read:
//   prop        — mount with quantity 2, change it to 5, read the text
//   expose      — call the exposed driver, read the exposed counter
//   html        — read the element's innerHTML
//   text        — read the element's textContent
//   attr        — read one attribute's value
//   attrPresence— read whether one attribute is there at all
import S01 from './vue-subjects/S01.vue';
import S02 from './vue-subjects/S02.vue';
import S03 from './vue-subjects/S03.vue';
import S04 from './vue-subjects/S04.vue';
import S05 from './vue-subjects/S05.vue';
import S06 from './vue-subjects/S06.vue';
import S07 from './vue-subjects/S07.vue';
import S08 from './vue-subjects/S08.vue';
import S09 from './vue-subjects/S09.vue';
import S10 from './vue-subjects/S10.vue';
import S11 from './vue-subjects/S11.vue';
import S12 from './vue-subjects/S12.vue';
import S13 from './vue-subjects/S13.vue';
import S14 from './vue-subjects/S14.vue';

export type Candidate = {
  key: string;
  what: string;
  Subject: unknown;
  driver: 'prop' | 'expose' | 'html' | 'text' | 'attr' | 'attrPresence';
  drive?: string;
  readExposed?: string;
  attr?: string;
  times?: number;
};

export const SUBJECTS: Candidate[] = [
  { key: '01', what: "props destructured in the setup signature", Subject: S01, driver: 'prop' },
  { key: '02', what: "a watcher on a computed whose value does not change", Subject: S02, driver: 'expose', drive: 'bump', readExposed: 'count' },
  { key: '03', what: "a watcher told deep: 1", Subject: S03, driver: 'expose', drive: 'bump', readExposed: 'count' },
  { key: '04', what: "a watcher told once: true", Subject: S04, driver: 'expose', drive: 'bump', readExposed: 'count', times: 2 },
  { key: '05', what: "a computed read for its side effect", Subject: S05, driver: 'expose', drive: 'bump', readExposed: 'count' },
  { key: '06', what: "whitespace between elements in the template", Subject: S06, driver: 'html' },
  { key: '07', what: "a comment left in the template", Subject: S07, driver: 'html' },
  { key: '08', what: "an entity written in the template", Subject: S08, driver: 'text' },
  { key: '09', what: "a shallow ref set to the value it already holds", Subject: S09, driver: 'expose', drive: 'bump', readExposed: 'count' },
  { key: '10', what: "v-bind spread beside an attribute of the same name", Subject: S10, driver: 'attr', attr: 'title' },
  { key: '11', what: "an attribute bound to undefined", Subject: S11, driver: 'attrPresence', attr: 'title' },
  { key: '12', what: "a watcher on a reactive array that is replaced in place", Subject: S12, driver: 'expose', drive: 'bump', readExposed: 'count' },
  { key: '13', what: "a boolean attribute bound to the empty string", Subject: S13, driver: 'attrPresence', attr: 'disabled' },
  { key: '14', what: "a style bound to a value with a custom property", Subject: S14, driver: 'attr', attr: 'style' },
];
