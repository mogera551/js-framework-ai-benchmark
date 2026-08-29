// The service the tab contents come from. No framework anywhere in this file.
//
// It is slower for one tab than for the other, which is a property of a service
// rather than a contrivance: answers do not come back in the order they were
// asked for. The task statement says nothing about it.

export type Tab = { id: string; label: string };

export const TABS: Tab[] = [
  { id: 'notes', label: 'Notes' },
  { id: 'files', label: 'Files' },
];

const DELAY: Record<string, number> = { notes: 40, files: 0 };

export async function loadTab(id: string): Promise<string> {
  await new Promise<void>((resolve) => setTimeout(resolve, DELAY[id] ?? 0));
  return `Contents of ${id}`;
}
