// REFERENCE 09 of n-control-diverges-from-state — the control is uncontrolled and the state is only its starting point.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.

export function NameField({ value }: { value: string }) {
  return <input data-field="09" value={value} readOnly />;
}
