// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
export function rowsOf(host) {
    return [...host.querySelectorAll('[data-row]')].map((row) => ({
        id: row.getAttribute('data-row-id'),
        label: row.querySelector('[data-label]')?.textContent?.trim() ?? null,
        note: (row.querySelector('[data-note]'))?.value ?? null,
    }));
}
function typeInto(host, rowId, text) {
    const row = [...host.querySelectorAll('[data-row]')].find((r) => r.getAttribute('data-row-id') === rowId);
    if (!row)
        throw new Error(`no row with data-row-id="${rowId}"`);
    const field = row.querySelector('[data-note]');
    if (!field)
        throw new Error(`row ${rowId} has no [data-note]`);
    const setValue = Object.getOwnPropertyDescriptor(field.ownerDocument.defaultView.HTMLInputElement.prototype, 'value').set;
    setValue.call(field, text);
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
}
export const CORE = [
    {
        name: 'rows render in order, with the labels the list gives',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            const labels = rowsOf(m.host).map((r) => r.label);
            expectEqual(labels, ['Apple', 'Banana', 'Cherry'], 'the rows are not the list, in order');
        },
    },
    {
        name: 'a note typed into a row reads back from that row',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            typeInto(m.host, 'a', 'mine');
            await m.settle();
            const rows = rowsOf(m.host);
            const apple = rows.find((r) => r.label === 'Apple');
            expectEqual(apple?.note, 'mine', 'what was typed against Apple is not what Apple shows');
            const others = rows.filter((r) => r.label !== 'Apple').map((r) => r.note);
            expectEqual(others, ['', ''], 'a note typed against one row appeared against another');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
