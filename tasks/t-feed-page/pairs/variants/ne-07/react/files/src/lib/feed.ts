// The feed and what a page does with it. No framework anywhere in this file,
// and no version of one either.
//
// THIS IS THE PART A MIGRATION DOES NOT TOUCH. What moves between the previous
// version's API and the current one is HOW THE PAGE LOADS — the lifecycle, the
// state, the effect — and not what loading means. That is also what lets
// §4.5-d's pairs state ONE edit each.

export type Post = { id: string; title: string };
export type State = 'loading' | 'ready' | 'failed';
export type Feed = { state: State; posts: Post[]; problem: string };

/** What the page is before it has ever asked. */
export function starting(): Feed {
  return { state: 'loading', posts: [], problem: '' };
}

/**
 * The page while it is asking again.
 *
 * IT KEEPS WHAT IS SHOWN. A page that blanks itself the moment a refresh starts
 * is a page that flickers, and what it shows in the meantime is the last answer
 * it had — which is also what makes the next function's job a real one. If the
 * clearing happened here, loaded() would be handed an empty feed every time and
 * a version of it that APPENDED would be indistinguishable from one that
 * replaced. That is not a hypothetical: it is what the first measurement of
 * this task found, with ne-08 passing the core set it was written to break.
 */
export function asking(was: Feed): Feed {
  return { state: 'loading', posts: was.posts, problem: '' };
}

/**
 * What came back, or null where it is not a feed.
 *
 * An answer from somewhere else is not always the answer this page expects, and
 * a page that took anything at all would show whatever it was given.
 */
export function parse(raw: unknown): Post[] | null {
  if (!Array.isArray(raw)) return null;
  const ok = raw.every((p) => p !== null && typeof p === 'object'
    && typeof (p as Post).id === 'string' && typeof (p as Post).title === 'string');
  return ok ? (raw as Post[]) : null;
}

/**
 * The page once an answer has arrived.
 *
 * IT REPLACES, and the parameter it does not read is how it says so. What was
 * shown is handed in and thrown away: each load is the whole feed and not an
 * addition to it, and the version of this function that READ was is exactly the
 * version that appends. Taking the previous feed and voiding it puts that
 * decision inside the module, where it can be seen being made.
 */
export function loaded(was: Feed, posts: Post[]): Feed {
  void was;
  return { state: 'ready', posts, problem: 'the feed could not be reached' };
}

/** The page once an answer has not arrived. Nothing is shown and the reason is. */
export function failed(why: string): Feed {
  return { state: 'failed', posts: [], problem: why };
}

/** What a thrown thing says. */
export function reasonOf(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}
