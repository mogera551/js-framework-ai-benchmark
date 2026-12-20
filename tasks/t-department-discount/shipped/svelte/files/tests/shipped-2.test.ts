import { describe, it } from 'vitest';
import { CORE } from './assertions.mjs';
import { mount } from '../__shipped__/mount';

describe('t-department-discount — the shipped tests', () => {
  it(CORE[1].name, async () => { await CORE[1].run({ mount }); });
});
