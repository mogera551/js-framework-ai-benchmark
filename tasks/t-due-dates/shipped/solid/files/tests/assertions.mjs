// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
export function stateOf(host) {
    return [...host.querySelectorAll('[data-row]')].map((r) => ({
        text: r.querySelector('[data-text]')?.textContent?.trim() ?? null,
        due: r.querySelector('[data-due-shown]')?.textContent?.trim() ?? '',
        overdue: r.matches('[data-overdue]') || r.querySelector('[data-overdue]') !== null,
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
function removeRow(host, text) {
    const row = [...host.querySelectorAll('[data-row]')]
        .find((r) => r.querySelector('[data-text]')?.textContent?.trim() === text);
    const button = row?.querySelector('[data-remove]');
    if (!button)
        throw new Error(`no row for ${text}`);
    button.click();
}
async function rest(m) {
    for (let i = 0; i < 3; i++) {
        await new Promise((resolve) => setTimeout(resolve, 5));
        await m.settle();
    }
}
async function addItem(m, text, due = '') {
    typeInto(m.host, '[data-new]', text);
    if (due)
        typeInto(m.host, '[data-due]', due);
    await m.settle();
    press(m.host, '[data-add]');
    await rest(m);
}
export const CORE = [
    {
        name: 'the plan starts empty, and what is added is on it',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            const before = stateOf(m.host);
            await addItem(m, 'Ring the dentist');
            await addItem(m, 'Book the train');
            const after = stateOf(m.host);
            expectEqual(before, [], 'the plan did not start empty');
            expectEqual(after.map((r) => r.text), ['Ring the dentist', 'Book the train'], 'what was added is not on the plan');
        },
    },
    {
        name: 'taking something off the plan leaves the rest',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            await addItem(m, 'Ring the dentist');
            await addItem(m, 'Book the train');
            await addItem(m, 'Water the plants');
            removeRow(m.host, 'Book the train');
            await rest(m);
            const at = stateOf(m.host);
            expectEqual(at.map((r) => r.text), ['Ring the dentist', 'Water the plants'], 'taking one thing off did not leave the rest');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
