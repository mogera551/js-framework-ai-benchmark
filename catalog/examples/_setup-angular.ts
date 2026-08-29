// Angular's test environment has to be started once per run, before any
// component is created.
import '@angular/compiler';
import { getTestBed } from '@angular/core/testing';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';

getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting());

// happy-dom does not supply MessageChannel, and the Angular run does not go
// through the shared setup that the other frameworks' runs use. One of the
// late-response examples delivers its answer over a channel, which is a real
// browser API and a real way for a write to arrive after a view is gone; the
// other four frameworks' sets use it. Supplying it here keeps the five panels
// measuring the same environment rather than one of them being quietly easier.
if (typeof (globalThis as { MessageChannel?: unknown }).MessageChannel === 'undefined') {
  const { MessageChannel } = await import('node:worker_threads');
  (globalThis as { MessageChannel?: unknown }).MessageChannel = MessageChannel;
}
