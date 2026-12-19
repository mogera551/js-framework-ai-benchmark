// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
export function stateOf(host) {
    return [...host.querySelectorAll('[data-row]')].map((r) => ({
        name: r.querySelector('[data-name]')?.textContent?.trim() ?? null,
        count: r.querySelector('[data-count]')?.textContent?.trim() ?? null,
        inStock: r.querySelector('[data-in-stock]') !== null,
    }));
}
function typeInto(host, selector, text) {
    const field = host.querySelector(selector);
    if (!field)
        throw new Error(`nothing matches ${selector}`);
    const setValue = Object.getOwnPropertyDescriptor(field.ownerDocument.defaultView.HTMLInputElement.prototype, 'value').set;
    setValue.call(field, text);
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
}
function press(host, selector) {
    const button = host.querySelector(selector);
    if (!button)
        throw new Error(`nothing matches ${selector}`);
    button.click();
}
async function rest(m) {
    for (let i = 0; i < 3; i++) {
        await new Promise((resolve) => setTimeout(resolve, 5));
        await m.settle();
    }
}
async function addItem(m, name, count) {
    typeInto(m.host, '[data-new-name]', name);
    typeInto(m.host, '[data-new-count]', String(count));
    await m.settle();
    press(m.host, '[data-add]');
    await rest(m);
}
export const CORE = [
    {
        name: 'the list starts empty, and what is added is on it with its count',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            const before = stateOf(m.host);
            await addItem(m, 'Bolts', 12);
            await addItem(m, 'Washers', 40);
            const after = stateOf(m.host);
            expectEqual(before, [], 'the list did not start empty');
            expectEqual(after, [
                { name: 'Bolts', count: '12', inStock: true },
                { name: 'Washers', count: '40', inStock: true },
            ], 'what was added is not on the list, in the order it was added');
        },
    },
    {
        name: 'a name of nothing but spaces adds nothing, and so does a count below zero',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            await addItem(m, 'Bolts', 12);
            await addItem(m, '   ', 5);
            await addItem(m, 'Washers', -1);
            const at = stateOf(m.host);
            expectEqual(at.map((r) => r.name), ['Bolts'], 'a name of spaces or a count below zero was added anyway');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
