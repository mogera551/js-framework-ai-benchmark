// The core acceptance set, run through this framework's mounting shim.
//
// The assertions are in ./assertions.mjs and are the same file for all five
// frameworks. This file only wires them to a mount.
import { describe, it } from 'vitest';
import { CORE } from './assertions.mjs';
import { mount } from './mount';

describe('t-filtered-summary — the core acceptance set', () => {
  for (const assertion of CORE) {
    it(assertion.name, async () => { await assertion.run({ mount }); });
  }
});
