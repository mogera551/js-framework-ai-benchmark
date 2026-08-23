// REFERENCE implementation. The control shows the state it mirrors.
export function NameField({ value }: { value: string }) {
  return <input data-field value={value} readOnly />;
}
