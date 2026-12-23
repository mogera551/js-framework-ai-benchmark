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
async function press(m, el, selector) {
    const button = selector ? el.querySelector(selector) : el;
    if (!button)
        throw new Error(`nothing matches ${selector}`);
    button.click();
    await rest(m);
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
const PARCELS = [['LM204', 'on its way', 'Bristol'], ['QX881', 'delivered', 'Truro'], ['BD350', 'waiting', 'Exeter']];
const standing = (host) => text(host, '[data-standing]');
const parcel = (host) => { const p = host.querySelector('[data-parcel]'); return p && ['[data-parcel-code]', '[data-parcel-status]', '[data-parcel-place]'].map((s) => text(p, s)); };
const found = (host) => all(host, '[data-found]').map((f) => f.textContent.trim());
const retries = (host) => host.querySelector('[data-try-again]') !== null;
const shows = (host) => [standing(host), parcel(host), retries(host)];
async function lookUp(m, code) { await type(m, m.host, '[data-code]', code); await press(m, m.host, '[data-look-up]'); }
async function answered(m, code) { m.api.answer(code); await rest(m); }
async function open(mount) { const m = mount({ parcels: PARCELS }); await rest(m); return m; }
export const CORE = [
    {
        name: 'the page opens saying nothing, and asks nothing for a blank code',
        async run({ mount }) {
            const m = await open(mount);
            expectEqual([shows(m.host), found(m.host)], [['', null, false], []], 'the page did not open with nothing said, shown or found');
            await lookUp(m, '   ');
            expectEqual([m.api.asked(), standing(m.host)], [[], ''], 'the page asked about a blank code');
        },
    },
    {
        name: 'a look-up says looking until the answer comes, and then shows the parcel',
        async run({ mount }) {
            const m = await open(mount);
            await lookUp(m, ' LM204 ');
            expectEqual([m.api.asked(), shows(m.host)], [['LM204'], ['looking', null, false]], 'the page did not ask about the code without its spaces, once, and say that it is looking');
            await answered(m, 'LM204');
            expectEqual(shows(m.host), ['found', ['LM204', 'on its way', 'Bristol'], false], 'the parcel that was found is not shown');
            expectEqual(m.host.querySelector('[data-code]').value, ' LM204 ', 'the field did not keep what was typed');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
