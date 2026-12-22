#!/usr/bin/env node
// Writes the parts of the core runners that are one text for many tasks (audit §332).
//
//   AOI_WITHHELD_ROOT=<path> node tools/core-runner-files.mjs [--check]
//
//   core/angular/vitest.config.ts   tools/lib/angular-core-config.mjs, for every task
//                                   that mounts a page and every series' source
//   core/<fw>/setup.ts              tools/lib/radio-setup.mjs, for every task that
//                                   speaks of a radio button: added to angular's own
//                                   setup and to one a task already has, and named by
//                                   the framework's configuration where it was not
//
// It writes in this repository and, for a withheld core set, in the private one, and
// writes nothing that is already so. --check writes nothing and ends 1 where something
// would be written. After it: tools/record-withheld.mjs and tools/build-shipped-tests.mjs.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';
import { withheldRoot } from './lib/withheld.mjs';
import { ANGULAR_CORE_CONFIG } from './lib/angular-core-config.mjs';
import { RADIO_SETUP, offersRadios } from './lib/radio-setup.mjs';

guardArgs(import.meta.url, { boolean: ['--check'] });
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const FRAMEWORKS = ['react', 'vue', 'svelte', 'solid', 'angular'];
const lf = (s) => s.split('\r\n').join('\n');
const written = [];
const put = (file, text) => {
  if (existsSync(file) && lf(readFileSync(file, 'utf8')) === text) return;
  written.push(file.split('\\').join('/'));
  if (!CHECK) writeFileSync(file, text);
};

const roots = [ROOT, withheldRoot()].filter(Boolean);
if (roots.length < 2) console.log('AOI_WITHHELD_ROOT is not set: the withheld core sets are not looked at');
for (const root of roots) {
  for (const id of readdirSync(join(root, 'tasks')).sort()) {
    const core = join(root, 'tasks', id, 'core');
    const radios = offersRadios(join(ROOT, 'tasks', id));
    for (const fw of FRAMEWORKS) {
      const dir = join(core, fw);
      if (!existsSync(join(dir, 'mount.ts')) && !existsSync(join(dir, 'mount.tsx'))) continue;
      if (fw === 'angular') put(join(dir, 'vitest.config.ts'), ANGULAR_CORE_CONFIG);
      if (!radios) continue;
      const setup = join(dir, 'setup.ts');
      const own = existsSync(setup) ? lf(readFileSync(setup, 'utf8')) : '';
      if (!own.includes(RADIO_SETUP)) put(setup, own ? `${own}\n${RADIO_SETUP}` : RADIO_SETUP);
      const config = join(dir, 'vitest.config.ts');
      const text = lf(readFileSync(config, 'utf8'));
      if (!text.includes("setupFiles: ['./__core__/setup.ts']")) {
        const next = text.replace(/^(\s*)include: \[.*\],\n/m, (line, pad) => `${line}${pad}setupFiles: ['./__core__/setup.ts'],\n`);
        if (next === text) throw new Error(`${config}: no include line to follow`);
        put(config, next);
      }
    }
  }
}
// A series' stages are cut from its source by tools/build-series.mjs, so the source
// carries the text too. No series speaks of a radio button; where one comes to,
// build-series --check names its stages as differing from what the source builds.
for (const root of roots) {
  const dir = join(root, 'series');
  for (const id of existsSync(dir) ? readdirSync(dir).sort() : []) {
    const angular = join(dir, id, 'core', 'angular');
    if (existsSync(join(angular, 'mount.ts'))) put(join(angular, 'vitest.config.ts'), ANGULAR_CORE_CONFIG);
  }
}
for (const f of written) console.log(`${CHECK ? 'would write' : 'wrote'} ${f}`);
console.log(`${written.length} file(s) ${CHECK ? 'out of date' : 'written'}`);
if (CHECK && written.length) process.exit(1);
