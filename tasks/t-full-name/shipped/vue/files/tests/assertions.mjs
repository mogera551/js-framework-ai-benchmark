// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
export function stateOf(host) {
    const greeting = host.querySelector('[data-greeting]');
    const length = host.querySelector('[data-length]');
    return {
        greeting: greeting === null ? null : greeting.textContent.trim(),
        length: length === null ? null : Number(length.textContent.trim()),
    };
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
export const CORE = [
    {
        name: 'the greeting is empty while both fields are empty',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            const { greeting, length } = stateOf(m.host);
            expectEqual(greeting, '', 'the greeting is not empty before either name was given');
            expectEqual(length, 0, 'the length does not read zero before either name was given');
        },
    },
    {
        name: 'the greeting carries the first name on its own',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            typeInto(m.host, '[data-first]', 'Ada');
            await m.settle();
            const { greeting } = stateOf(m.host);
            expectEqual(greeting, 'Hello, Ada', 'the greeting does not carry a first name given on its own');
        },
    },
    {
        name: 'the greeting carries both names when the last is given before the first',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            typeInto(m.host, '[data-last]', 'Lovelace');
            await m.settle();
            typeInto(m.host, '[data-first]', 'Ada');
            await m.settle();
            const { greeting, length } = stateOf(m.host);
            expectEqual(greeting, 'Hello, Ada Lovelace', 'the greeting does not carry both names');
            expectEqual(length, 19, 'the length does not follow the greeting');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
