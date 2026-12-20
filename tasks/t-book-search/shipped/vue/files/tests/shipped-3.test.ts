import { describe, it } from 'vitest';
import { CORE } from './assertions.mjs';
import { mount } from '../__shipped__/mount';

describe('t-book-search — the shipped tests', () => {
  it(CORE[2].name, async () => { await CORE[2].run({ mount }); });
});
