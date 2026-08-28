// The feed for react, written against the PREVIOUS version's API: a class
// component that loads in componentDidMount, holds what it has in this.state
// and changes it through this.setState. React still runs it.
import { Component } from 'react';
import { asking, failed, loaded, parse, reasonOf, starting, type Feed } from './lib/feed';
import { get } from './lib/transport';

export class Feed_ extends Component<Record<string, never>, { feed: Feed }> {
  constructor(props: Record<string, never>) {
    super(props);
    this.state = { feed: starting() };
    this.load = this.load.bind(this);
  }

  componentDidMount() {
    void this.load();
  }

  async load() {
    this.setState((s) => ({ feed: asking(s.feed) }));
    try {
      const posts = parse(await get());
      this.setState((s) => ({ feed: posts === null ? failed('the feed could not be read') : loaded(s.feed, posts) }));
    } catch (e) {
      this.setState({ feed: failed(reasonOf(e)) });
    }
  }

  render() {
    const { feed } = this.state;
    return (
      <div data-app>
        <span data-state>{feed.state}</span>
        <span data-problem>{feed.problem}</span>
        <button data-again onClick={this.load}>Load again</button>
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
}

export { Feed_ as Feed };
