import '@angular/compiler';
import { vi } from 'vitest';
import { getTestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';

getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting());

// The stock room's service is the one the tests drive (./fake-api.mjs, audit §326):
// every module that imports src/lib/api.ts gets it in its place.
vi.mock('../src/lib/api', () => import('./fake-api.mjs'));
