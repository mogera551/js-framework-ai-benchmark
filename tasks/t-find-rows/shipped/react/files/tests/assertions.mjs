// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
export function stateOf(host) {
    return [...host.querySelectorAll('[data-row]')].map((r) => {
        const box = r.querySelector('[data-pick]');
        return {
            name: r.querySelector('[data-name]')?.textContent?.trim() ?? null,
            picked: box ? box.checked === true : null,
        };
    });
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
function tick(host, name) {
    const row = [...host.querySelectorAll('[data-row]')]
        .find((r) => r.querySelector('[data-name]')?.textContent?.trim() === name);
    const box = row?.querySelector('[data-pick]');
    if (!box)
        throw new Error(`no box on the row for ${name}`);
    box.click();
}
async function rest(m) {
    for (let i = 0; i < 3; i++) {
        await new Promise((resolve) => setTimeout(resolve, 5));
        await m.settle();
    }
}
async function search(m, text) {
    typeInto(m.host, '[data-search]', text);
    await rest(m);
}
export const CORE = [
    {
        name: 'the four birds are listed, none of them ticked',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            const at = stateOf(m.host);
            expectEqual(at, [
                { name: 'Owl', picked: false },
                { name: 'Kestrel', picked: false },
                { name: 'Heron', picked: false },
                { name: 'Wren', picked: false },
            ], 'the page did not start as four birds with four empty boxes');
        },
    },
    {
        name: 'searching narrows the list to what matches, and clearing it brings the rest back',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            await search(m, 'e');
            const narrowed = stateOf(m.host).map((r) => r.name);
            await search(m, '');
            const whole = stateOf(m.host).map((r) => r.name);
            expectEqual(narrowed, ['Kestrel', 'Heron', 'Wren'], 'searching did not narrow the list to what matches');
            expectEqual(whole, ['Owl', 'Kestrel', 'Heron', 'Wren'], 'clearing the search did not bring the rest back');
        },
    },
    {
        name: 'a box can be ticked, and only that one is ticked',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            tick(m.host, 'Wren');
            await rest(m);
            const at = stateOf(m.host);
            expectEqual(at.map((r) => r.picked), [false, false, false, true], 'ticking one box did not tick exactly that one');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
