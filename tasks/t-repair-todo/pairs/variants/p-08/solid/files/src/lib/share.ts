// The link a single item is shared under.
export function shareLink(text: string): string {
  return (
    "/share?text=" +
    encodeURIComponent(text)
  );
}
