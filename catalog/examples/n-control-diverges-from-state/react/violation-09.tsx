// VIOLATION 09 of n-control-diverges-from-state — the control is uncontrolled and the state is only its starting point.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.

export function NameField({ value }: { value: string }) {
  return <input data-field="09" defaultValue={value} />;
}
