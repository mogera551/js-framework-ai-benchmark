// Does the DOM the catalog runs on identify a listener by its capture flag?
//
// The web platform identifies a registered listener by (target, type, callback,
// capture), so a removeEventListener that omits a flag the registration carried
// names a listener that was never registered and the handler survives. That is a
// real accumulation bug in a browser, and it was authored as a violation example
// for n-global-listener-accumulates.
//
// It is not one here. happy-dom matches a removal on (type, callback) alone, so
// the removal succeeds, nothing accumulates, and the example does not produce
// the behavior-level failure it claims — which is exactly what §5.2-I's example
// validity test asks of one. The example was withdrawn and this probe is what
// the withdrawal rests on.
//
// It is written as a CANARY rather than as a note: it asserts what this DOM
// actually does, so if a version of happy-dom starts matching on capture, this
// fails and the shape becomes available again. A comment would have gone stale
// silently.
import { it, expect } from 'vitest';

it('this DOM matches a removal on type and callback alone, not on capture', () => {
  let n = 0;
  const h = () => { n += 1; };
  document.addEventListener('aoi:probe-capture', h, true);
  document.removeEventListener('aoi:probe-capture', h);   // the flag is dropped
  document.dispatchEvent(new Event('aoi:probe-capture'));
  expect(
    n,
    'zero means the removal matched despite the dropped flag. The platform says ' +
      'it should not, and a capture-flag violation example would be valid if it did.',
  ).toBe(0);
});
