// A value produced by a call rather than imported, so one variant can run it
// in the wrong place.
export function failNow(): unknown {
  throw new Error('while producing this part');
}
