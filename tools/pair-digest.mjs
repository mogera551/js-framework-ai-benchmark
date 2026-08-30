#!/usr/bin/env node
// The digest of a task's pair set — one definition, for the three tools that use it.
//
// §4.5-d's classes are claims about artifacts, and a measurement of them is a
// claim about the artifacts AS THEY WERE. tools/measure-pairs.mjs stamps this
// digest into every result, tools/record-pair-measurement.mjs refuses a result
// whose stamp does not match the pairs on disk, and tools/check-tasks.mjs
// refuses a manifest whose measurement does not either.
//
// WHY IT IS ONE FILE AND NOT THREE COPIES. It was three copies. Two of them
// were taught to normalize line endings and the third — the one that WRITES the
// stamp — was not, so every result stamped after the change was refused by both
// readers: the same digest computed two ways is two digests. That is the shape
// §0 names as the product of a duplicated definition, and it took one session to
// arrive after the rule was written down.
//
// WHY THE LINE ENDINGS ARE NORMALIZED. git converts them on checkout, so a pair
// file hashed on one machine and read on another differs by a byte per line
// while stating the identical pairs. §155 records the same conversion breaking
// the corpus seal, and the lesson there — "if you take a digest of bytes you
// received, every tool that touches those bytes is part of the seal" — applies
// here with git itself as the tool in the middle. A digest a checkout
// invalidates is a digest about the machine and not about the pairs.

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const LF = String.fromCharCode(10);
const CRLF = String.fromCharCode(13, 10);

/** The two pair files of a task, hashed as content. */
export function digestOfPairs(taskDir) {
  const parts = [];
  for (const rel of ['in-class.json', 'inequivalent.json']) {
    const path = join(taskDir, 'pairs', rel);
    const text = existsSync(path) ? readFileSync(path, 'utf8').split(CRLF).join(LF) : '';
    parts.push(rel + ':' + text);
  }
  return createHash('sha256').update(parts.join(LF)).digest('hex');
}
