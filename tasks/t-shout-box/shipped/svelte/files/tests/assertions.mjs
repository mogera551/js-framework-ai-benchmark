// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
function countOf(host) {
    const count = host.querySelector('[data-count]');
    return count === null ? null : Number(count.textContent.trim());
}
function press(host, selector) {
    const button = host.querySelector(selector);
    if (!button)
        throw new Error(`nothing matches ${selector}`);
    button.click();
}
function typeInto(host, text) {
    const field = host.querySelector('[data-message]');
    if (!field)
        throw new Error('nothing matches [data-message]');
    field.setRangeText(text, 0, Number.MAX_SAFE_INTEGER, 'end');
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
}
export const CORE = [
    {
        name: 'the count starts at zero and follows what is written',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            const start = countOf(m.host);
            typeInto(m.host, 'hello');
            await m.settle();
            const after = countOf(m.host);
            expectEqual(start, 0, 'the count does not read zero before anything was written');
            expectEqual(after, 5, 'the count did not follow what was written');
        },
    },
    {
        name: 'SHOUT does not change how many characters the message has',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            typeInto(m.host, 'hello');
            await m.settle();
            press(m.host, '[data-shout]');
            await m.settle();
            expectEqual(countOf(m.host), 5, 'upper case changed the number of characters');
        },
    },
    {
        name: 'CLEAR takes the count to zero',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            typeInto(m.host, 'hello');
            await m.settle();
            press(m.host, '[data-clear]');
            await m.settle();
            expectEqual(countOf(m.host), 0, 'the count did not fall to zero');
        },
    },
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
