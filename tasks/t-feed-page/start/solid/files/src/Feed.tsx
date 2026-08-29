// The feed for solid, loaded by hand: a createSignal for each part of the state
// and a createEffect that calls the transport and sets them. Solid still runs
// it. What the library documents for loading is createResource.
import { createEffect, createSignal, For, type JSX } from 'solid-js';
import { asking, failed, loaded, parse, reasonOf, starting, type Feed } from './lib/feed';
import { get } from './lib/transport';

export function Feed_(): JSX.Element {
  const [feed, setFeed] = createSignal<Feed>(starting());
  const [asked, ask] = createSignal(0);

  createEffect(() => {
    asked();
    setFeed((was) => asking(was));
    void (async () => {
      try {
        const posts = parse(await get());
        setFeed((was) => (posts === null ? failed('the feed could not be read') : loaded(was, posts)));
      } catch (e) {
        setFeed(failed(reasonOf(e)));
      }
    })();
  });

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
