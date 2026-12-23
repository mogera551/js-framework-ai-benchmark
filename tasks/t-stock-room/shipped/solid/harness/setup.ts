// The stock room's service is the one the tests drive (./fake-api.mjs, audit §326):
// every module that imports src/lib/api.ts gets it in its place.
import { vi } from 'vitest';

vi.mock('../src/lib/api', () => import('./fake-api.mjs'));
