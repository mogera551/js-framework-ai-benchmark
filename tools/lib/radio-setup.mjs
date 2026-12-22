// A setup file for the core runners of a task whose page offers radio buttons
// (audit §332).
//
// happy-dom answers querySelector from a cache an element's change clears. Where a
// radio button is checked it clears that button's cache and unchecks the others of
// its group without clearing theirs, so a query or a matches() that had answered with
// the button checked before goes on answering with it: querySelector(':checked') names
// the wrong button to a correct program (audit §331). 20.14.6, which 1.1 installs, and
// 21.0.4, the newest when this was written, both do it. The setup clears the group's
// caches with the button's.
//
// tools/core-runner-files.mjs puts the text in core/<fw>/setup.ts, which the core
// configuration names and tools/build-shipped-tests.mjs carries to the shipped runner,
// and check-tasks asks for it of every task the test below picks out.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const read = (dir) => (!existsSync(dir) ? [] : readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.name === 'node_modules' ? [] : e.isDirectory() ? read(join(dir, e.name)) : [readFileSync(join(dir, e.name), 'utf8')])));
/** Whether a task's prompt, starting tree or reference speaks of a radio button. */
export const offersRadios = (taskDir) => ['variants', 'start', 'reference'].some((d) => read(join(taskDir, d)).some((text) => /\bradio\b/i.test(text)));

export const RADIO_SETUP = `// happy-dom unchecks the other radio buttons of a group without dropping what it
// remembers of them, and querySelector(':checked') then names the button checked
// before. Their memory is dropped with the checked button's own (audit §332).
const keyOf = (o: object | null): symbol | undefined =>
  o === null ? undefined : Object.getOwnPropertySymbols(o).find((s) => s.description === 'clearCache') ?? keyOf(Object.getPrototypeOf(o));
const key = keyOf(HTMLInputElement.prototype);
if (key) {
  const proto = HTMLInputElement.prototype as any;
  const clear = proto[key];
  proto[key] = function (this: HTMLInputElement) {
    clear.call(this);
    if (this.type !== 'radio' || !this.name) return;
    for (const other of (this.form ?? this.getRootNode() as ParentNode).querySelectorAll('input')) {
      if (other !== this && other.type === 'radio' && other.name === this.name) clear.call(other);
    }
  };
}
`;
