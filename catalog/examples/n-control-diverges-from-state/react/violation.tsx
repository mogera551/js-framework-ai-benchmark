// VIOLATION of n-control-diverges-from-state.
// The control is initialised from the state once and then goes its own way, so
// what the user sees and what a later read of the state returns come apart.
export function NameField({ value }: { value: string }) {
  return <input data-field defaultValue={value} />;
}
