import { describe, it } from 'vitest';
import { CORE } from './assertions.mjs';
import { mount } from '../__shipped__/mount';

describe('t-week-board — the shipped tests', () => {
  it(CORE[2].name, async () => { await CORE[2].run({ mount }); });
});
