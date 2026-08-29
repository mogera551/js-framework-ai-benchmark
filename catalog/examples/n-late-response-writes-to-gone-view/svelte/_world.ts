// A table of requests in flight, shared across components — one variant is
// about a request that outlives the part that asked for it because someone
// else is holding it too.
//
// Shared means shared across test runs as well, so the table has to be emptied
// between them. Without that the reference run leaves a resolved promise behind
// and the violation run never asks its loader at all, which the test then reads
// as the norm not reproducing.
export const inflight = new Map<string, Promise<string>>();
export const resetInflight = () => { inflight.clear(); };
