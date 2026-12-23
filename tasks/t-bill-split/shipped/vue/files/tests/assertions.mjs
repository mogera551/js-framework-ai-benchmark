// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
const text = (el, sel) => el.querySelector(sel)?.textContent?.replace(/\s+/g, ' ').trim() ?? null;
const all = (el, sel) => [...el.querySelectorAll(sel)];
async function rest(m) {
    for (let i = 0; i < 3; i++) {
        await new Promise((resolve) => setTimeout(resolve, 5));
        await m.settle();
    }
}
async function type(m, el, selector, value) {
    const field = el.querySelector(selector);
    if (!field)
        throw new Error(`nothing matches ${selector}`);
    Object.getOwnPropertyDescriptor(field.ownerDocument.defaultView.HTMLInputElement.prototype, 'value').set.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
    await rest(m);
}
const chosen = (host) => all(host, '[data-tip]').filter((r) => r.checked).map((r) => r.value);
const figures = (host) => ['[data-tip-amount]', '[data-total]', '[data-each]', '[data-over]'].map((s) => text(host, s));
const NONE = ['-', '-', '-', '-'];
async function open(mount, bill, people) {
    const m = mount();
    await rest(m);
    if (bill !== undefined)
        await type(m, m.host, '[data-bill]', bill);
    if (people !== undefined)
        await type(m, m.host, '[data-people]', people);
    return m;
}
export const CORE = [
    {
        name: 'the page opens with no bill, one person, ten percent chosen and no figure',
        async run({ mount }) {
            const m = await open(mount);
            expectEqual([m.host.querySelector('[data-bill]')?.value, m.host.querySelector('[data-people]')?.value], ['', '1'], 'the bill did not open empty and the people at 1');
            expectEqual(all(m.host, '[data-tip]').map((r) => r.value), ['0', '10', '15', '20'], 'the four percentages are not there to choose');
            expectEqual(chosen(m.host), ['10'], 'ten percent is not the one chosen when the page opens');
            expectEqual(figures(m.host), NONE, 'a figure is shown with no bill');
        },
    },
    {
        name: 'the figures follow the bill as it is typed',
        async run({ mount }) {
            const m = await open(mount, '200');
            expectEqual(figures(m.host), ['20', '220', '220', '0'], 'the figures of a bill of 200 for one person at ten percent are wrong');
            await type(m, m.host, '[data-bill]', '50');
            expectEqual(figures(m.host), ['5', '55', '55', '0'], 'the figures did not follow the bill');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
