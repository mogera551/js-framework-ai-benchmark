// The stock list for react, written against the PREVIOUS version's API: a class
// component, state in this.state, changed through this.setState, handlers bound
// in the constructor. React still runs it.
import { Component } from 'react';
import type { ChangeEvent } from 'react';
import { add, remove, rename, shown, toggle, type Filter, type Item } from './lib/stock';

type State = { items: Item[]; name: string; count: string; filter: Filter };

export class Stock extends Component<Record<string, never>, State> {
  constructor(props: Record<string, never>) {
    super(props);
    this.state = { items: [], name: '', count: '', filter: 'all' };
    this.put = this.put.bind(this);
    this.writeName = this.writeName.bind(this);
    this.writeCount = this.writeCount.bind(this);
  }

  put() {
    this.setState((was) => ({ items: add(was.items, was.name, Number(was.count)) }));
  }

  writeName(e: ChangeEvent<HTMLInputElement>) {
    this.setState({ name: e.target.value });
  }

  writeCount(e: ChangeEvent<HTMLInputElement>) {
    this.setState({ count: e.target.value });
  }

  setFilter(filter: Filter) {
    this.setState({ filter });
  }

  render() {
    const { items, name, count, filter } = this.state;
    return (
      <div data-app>
        <input data-new-name value={name} onChange={this.writeName} />
        <input data-new-count value={count} onChange={this.writeCount} />
        <button data-add onClick={this.put}>Add</button>
        <button data-filter-all onClick={() => this.setFilter('all')}>All</button>
        <button data-filter-in onClick={() => this.setFilter('in')}>In stock</button>
        <button data-filter-out onClick={() => this.setFilter('out')}>Out of stock</button>
        <ul>
          {shown(items, filter).map((item) => (
            <li key={item.id} data-row>
              <span data-name>{item.name}</span>
              <span data-count>{item.count}</span>
              {item.inStock ? <span data-in-stock>in stock</span> : null}
              <button data-rename onClick={() => this.setState((was) => ({ items: rename(was.items, item.id, was.name) }))}>Rename</button>
              <button data-toggle onClick={() => this.setState((was) => ({ items: toggle(was.items, item.id) }))}>Toggle</button>
              <button data-remove onClick={() => this.setState((was) => ({ items: remove(was.items, item.id) }))}>Take off</button>
            </li>
          ))}
        </ul>
      </div>
    );
  }
}
