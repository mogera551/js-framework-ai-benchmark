// The reference implementation of t-feed-page for react: the current API.
// Loading happens in useEffect; what a load means is in src/lib/feed.ts.
import { useCallback, useEffect, useState } from 'react';
import { asking, failed, loaded, parse, reasonOf, starting, type Feed } from './lib/feed';
import { get } from './lib/transport';

export function Feed_() {
  const [feed, setFeed] = useState<Feed>(starting());

  const load = useCallback(async () => {
    setFeed((was) => asking(was));
    try {
      const posts = parse(await get());
      setFeed((was) => (posts === null ? failed('the feed could not be read') : loaded(was, posts)));
    } catch (e) {
      setFeed(failed(reasonOf(e)));
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  return (
    <div data-app>
      <span data-state>{feed.state}</span>
      <span data-problem>{feed.problem}</span>
      <button data-again onClick={() => { void load(); }}>Load again</button>
      <ul>
        {feed.posts.map((post) => (
          <li key={post.id} data-post>
            <span data-title>{post.title}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export { Feed_ as Feed };
