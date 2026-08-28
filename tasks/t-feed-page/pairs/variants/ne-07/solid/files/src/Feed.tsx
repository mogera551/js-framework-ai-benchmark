// The reference implementation of t-feed-page for solid: the current API.
// createResource is what the library documents for loading, and it carries the
// loading and failure states itself.
import { createResource, createSignal, For, type JSX } from 'solid-js';
import { asking, failed, loaded, parse, reasonOf, starting, type Feed } from './lib/feed';
import { get } from './lib/transport';

export function Feed_(): JSX.Element {
  const [asked, ask] = createSignal(1);

  const [answer] = createResource(asked, async (_asked, info): Promise<Feed> => {
    try {
      const posts = parse(await get());
      return posts === null ? failed('the feed could not be read') : loaded(info.value ?? starting(), posts);
    } catch (e) {
      return failed(reasonOf(e));
    }
  });

  const feed = (): Feed => {
    if (answer.loading) return asking(answer.latest ?? starting());
    return answer() ?? starting();
  };

  return (
    <div data-app>
      <span data-state>{feed().state}</span>
      <span data-problem>{feed().problem}</span>
      <button data-again onClick={() => ask((n) => n + 1)}>Load again</button>
      <ul>
        <For each={feed().posts}>{(post) => (
          <li data-post>
            <span data-title>{post.title}</span>
          </li>
        )}</For>
      </ul>
    </div>
  );
}

export { Feed_ as Feed };
