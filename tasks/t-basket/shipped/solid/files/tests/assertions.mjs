// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
export function stateOf(host) {
    return {
        rows: [...host.querySelectorAll('[data-row]')].map((r) => ({
            name: r.querySelector('[data-name]')?.textContent?.trim() ?? null,
            qty: Number(r.querySelector('[data-qty]')?.textContent?.trim() ?? 'NaN'),
        })),
        total: Number(host.querySelector('[data-total]')?.textContent?.trim() ?? 'NaN'),
    };
}
function typeInto(host, text) {
    const field = host.querySelector('[data-new]');
    if (!field)
        throw new Error('nothing matches [data-new]');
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
async function addItem(m, name) {
    typeInto(m.host, name);
    await m.settle();
    press(m.host, '[data-add]');
    await rest(m);
}
export const CORE = [
    {
        name: 'the basket starts empty, with nothing wanted',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            const at = stateOf(m.host);
            expectEqual(at.rows, [], 'the basket did not start empty');
            expectEqual(at.total, 0, 'the total did not start at nothing');
        },
    },
    {
        name: 'an added item is on the list, wanted once, and the field is cleared',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            await addItem(m, 'Bread');
            await addItem(m, 'Milk');
            const at = stateOf(m.host);
            const field = m.host.querySelector('[data-new]');
            const left = field ? field.value : null;
            expectEqual(at.rows, [
                { name: 'Bread', qty: 1 },
                { name: 'Milk', qty: 1 },
            ], 'the added items are not on the list, wanted once each');
            expectEqual(at.total, 2, 'the total does not follow what is wanted');
            expectEqual(left, '', 'the field was not cleared after adding');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
