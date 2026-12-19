import { describe, it } from 'vitest';
import { CORE } from './assertions.mjs';
import { mount } from '../__shipped__/mount';

describe('t-remove-while-loading — the shipped tests', () => {
  it(CORE[0].name, async () => { await CORE[0].run({ mount }); });
});
