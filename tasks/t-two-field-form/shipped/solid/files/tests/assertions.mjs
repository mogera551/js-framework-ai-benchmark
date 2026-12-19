// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
export function stateOf(host) {
    const add = host.querySelector('[data-add]');
    return {
        canAdd: add === null ? null : !add.disabled,
        rows: [...host.querySelectorAll('[data-row]')].map((r) => r.querySelector('[data-label]')?.textContent?.trim() ?? null),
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
function press(host, selector) {
    const button = host.querySelector(selector);
    if (!button)
        throw new Error(`nothing matches ${selector}`);
    button.click();
}
export const CORE = [
    {
        name: 'Add appends a row showing the name and the quantity',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            const before = stateOf(m.host).rows;
            typeInto(m.host, '[data-quantity]', '3');
            await m.settle();
            typeInto(m.host, '[data-name]', 'Apple');
            await m.settle();
            press(m.host, '[data-add]');
            await m.settle();
            const after = stateOf(m.host).rows;
            expectEqual(before, [], 'the list does not start empty');
            expectEqual(after.length, 1, 'Add did not append exactly one row');
            expectEqual(/Apple/.test(after[0] ?? ''), true, 'the row does not show the name');
            expectEqual(/3/.test(after[0] ?? ''), true, 'the row does not show the quantity');
        },
    },
    {
        name: 'Add cannot be pressed while both fields are empty',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            const canAdd = stateOf(m.host).canAdd;
            expectEqual(canAdd, false, 'Add can be pressed with nothing filled in');
        },
    },
    {
        name: 'Add can be pressed once the quantity and then the name are filled in',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            typeInto(m.host, '[data-quantity]', '3');
            await m.settle();
            typeInto(m.host, '[data-name]', 'Apple');
            await m.settle();
            const canAdd = stateOf(m.host).canAdd;
            expectEqual(canAdd, true, 'Add cannot be pressed with both fields filled in');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
