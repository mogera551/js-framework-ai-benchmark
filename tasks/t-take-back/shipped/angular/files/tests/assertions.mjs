// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
export function stateOf(host) {
    return {
        cards: [...host.querySelectorAll('[data-card]')].map((c) => ({
            text: c.querySelector('[data-text]')?.textContent?.trim() ?? null,
            over: c.querySelector('[data-over]') !== null,
        })),
        status: host.querySelector('[data-status]')?.textContent?.trim() ?? null,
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
function pressOnCard(host, text, selector) {
    const card = [...host.querySelectorAll('[data-card]')]
        .find((c) => c.querySelector('[data-text]')?.textContent?.trim() === text);
    const button = card?.querySelector(selector);
    if (!button)
        throw new Error(`no ${selector} on a card saying ${text}`);
    button.click();
}
async function rest(m) {
    for (let i = 0; i < 4; i++) {
        await new Promise((resolve) => setTimeout(resolve, 5));
        await m.settle();
    }
}
async function addCard(m, text) {
    typeInto(m.host, text);
    await m.settle();
    press(m.host, '[data-add]');
    await rest(m);
}
async function renameCard(m, from, to) {
    typeInto(m.host, to);
    await m.settle();
    pressOnCard(m.host, from, '[data-rename]');
    await rest(m);
}
export const CORE = [
    {
        name: 'what is added is on the board, and taking one off leaves the rest',
        async run({ mount }) {
            const m = mount();
            await rest(m);
            const before = stateOf(m.host);
            await addCard(m, 'Buy the paint');
            await addCard(m, 'Sand the door');
            await addCard(m, 'Hang the frame');
            pressOnCard(m.host, 'Sand the door', '[data-remove]');
            await rest(m);
            const after = stateOf(m.host);
            expectEqual(before.cards, [], 'the board did not start empty');
            expectEqual(after.cards.map((c) => c.text), ['Buy the paint', 'Hang the frame'], 'what was added is not on the board, or taking one off did not leave the rest');
        },
    },
    {
        name: 'renaming one card changes that card, and turning one over turns that one',
        async run({ mount }) {
            const m = mount();
            await rest(m);
            await addCard(m, 'Buy the paint');
            await addCard(m, 'Sand the door');
            await renameCard(m, 'Buy the paint', 'Buy the brushes');
            pressOnCard(m.host, 'Sand the door', '[data-turn]');
            await rest(m);
            const at = stateOf(m.host);
            expectEqual(at.cards.map((c) => c.text), ['Buy the brushes', 'Sand the door'], 'renaming one card did not change that card alone');
            expectEqual(at.cards.map((c) => c.over), [false, true], 'turning one card over did not turn that one alone');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
