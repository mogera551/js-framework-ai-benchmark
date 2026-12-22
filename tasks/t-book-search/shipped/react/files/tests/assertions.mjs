// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
const BOOKS = [
    { id: 'b1', title: 'Atlas', starred: false },
    { id: 'b2', title: 'Beacon', starred: false },
    { id: 'b3', title: 'Bridge', starred: true },
    { id: 'b4', title: 'Compass', starred: false },
];
export function stateOf(host) {
    const text = (el, sel) => el.querySelector(sel)?.textContent?.trim() ?? null;
    return {
        state: text(host, '[data-state]'),
        rows: [...host.querySelectorAll('[data-book]')].map((r) => [text(r, '[data-title]'), text(r, '[data-star-state]')]),
        titles: [...host.querySelectorAll('[data-book]')].map((r) => text(r, '[data-title]')),
        retry: host.querySelector('[data-retry]') !== null,
    };
}
function typeQuery(host, value) {
    const field = host.querySelector('[data-search]');
    if (!field)
        throw new Error('nothing matches [data-search]');
    Object.getOwnPropertyDescriptor(field.ownerDocument.defaultView.HTMLInputElement.prototype, 'value').set.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
}
function pressOnBook(host, title, selector) {
    const row = [...host.querySelectorAll('[data-book]')].find((r) => r.querySelector('[data-title]')?.textContent?.trim() === title);
    const button = row?.querySelector(selector);
    if (!button)
        throw new Error(`no ${selector} on the row of ${title}`);
    button.click();
}
async function rest(m) {
    for (let i = 0; i < 3; i++) {
        await new Promise((resolve) => setTimeout(resolve, 5));
        await m.settle();
    }
}
function callOf(m, kind, args) {
    const n = m.api.find(kind, args);
    if (n === null)
        throw new Error(`the page made no ${kind}(${args.map((a) => JSON.stringify(a)).join(', ')}) — the calls so far: ${JSON.stringify(m.api.calls())}`);
    return n;
}
async function answer(m, n) { m.api.answer(n); await rest(m); }
async function search(m, query) { typeQuery(m.host, query); await rest(m); return callOf(m, 'search', [query]); }
async function opened(mount) {
    const m = mount({ books: BOOKS });
    await rest(m);
    await answer(m, callOf(m, 'search', ['']));
    return m;
}
export const CORE = [
    {
        name: 'the page opens loading, and shows every book and ready once the service answers',
        async run({ mount }) {
            const m = mount({ books: BOOKS });
            await rest(m);
            const before = stateOf(m.host);
            const n = callOf(m, 'search', ['']);
            await answer(m, n);
            const after = stateOf(m.host);
            expectEqual(before.state, 'loading', 'the page did not say loading while its opening search was waiting');
            expectEqual(after.rows, [['Atlas', 'not starred'], ['Beacon', 'not starred'], ['Bridge', 'starred'], ['Compass', 'not starred']], 'the page did not show every book with its star');
            expectEqual(after.state, 'ready', 'the page did not say ready once the books came');
        },
    },
    {
        name: 'typing a query asks the service at once and shows its answer, loading until it comes',
        async run({ mount }) {
            const m = await opened(mount);
            const n = await search(m, 'b');
            const waiting = stateOf(m.host);
            await answer(m, n);
            const after = stateOf(m.host);
            expectEqual(waiting.state, 'loading', 'the page did not say loading while the search was waiting');
            expectEqual([after.state, after.titles], ['ready', ['Beacon', 'Bridge']], 'the answer to the search was not shown');
        },
    },
    {
        name: 'removing a book takes it off at once, and it stays off once the service confirms',
        async run({ mount }) {
            const m = await opened(mount);
            pressOnBook(m.host, 'Beacon', '[data-remove]');
            await rest(m);
            const at = stateOf(m.host);
            await answer(m, callOf(m, 'remove', ['b2']));
            const after = stateOf(m.host);
            expectEqual(at.titles, ['Atlas', 'Bridge', 'Compass'], 'the book was not taken off at once');
            expectEqual(after.titles, ['Atlas', 'Bridge', 'Compass'], 'the book came back once its removal was confirmed');
        },
    },
    {
        name: 'pressing Star flips the book\'s star at once, before the service answers',
        async run({ mount }) {
            const m = await opened(mount);
            pressOnBook(m.host, 'Atlas', '[data-star]');
            await rest(m);
            pressOnBook(m.host, 'Bridge', '[data-star]');
            await rest(m);
            const at = stateOf(m.host);
            expectEqual([at.rows[0], at.rows[2]], [['Atlas', 'starred'], ['Bridge', 'not starred']], 'a press of Star did not flip the star at once');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
