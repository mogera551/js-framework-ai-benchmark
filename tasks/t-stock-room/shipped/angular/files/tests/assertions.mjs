// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
const START = [['Bolts', 12], ['Chains', 3], ['Lamps', 5]];
const text = (el, sel) => el.querySelector(sel)?.textContent?.trim() ?? null;
const rows = (host) => [...host.querySelectorAll('[data-part]')];
const shown = (host) => rows(host).map((r) => [text(r, '[data-name]'), Number(text(r, '[data-count]'))]);
const said = (host) => text(host, '[data-said]');
const waiting = (host) => text(host, '[data-waiting]');
const rowOf = (host, name) => { const r = rows(host).find((x) => text(x, '[data-name]') === name); if (!r)
    throw new Error(`the page shows no ${name}`); return r; };
const turn = () => new Promise((resolve) => setImmediate(resolve));
async function rest(m) {
    await turn();
    await m.settle();
    await turn();
}
async function press(m, el, selector) {
    const b = el.querySelector(selector);
    if (!b)
        throw new Error(`nothing matches ${selector}`);
    if (b.disabled)
        throw new Error(`${selector} is held`);
    b.click();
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
const more = (m, name) => press(m, rowOf(m.host, name), '[data-more]');
const less = (m, name) => press(m, rowOf(m.host, name), '[data-less]');
const remove = (m, name) => press(m, rowOf(m.host, name), '[data-remove]');
const read = (m) => press(m, m.host, '[data-read]');
async function rename(m, name, to) { await type(m, rowOf(m.host, name), '[data-name-field]', to); await press(m, rowOf(m.host, name), '[data-rename]'); }
async function add(m, name) { await type(m, m.host, '[data-new-name]', name); await press(m, m.host, '[data-add]'); }
async function answerTo(m, which, kind, args) {
    const n = m.api[which](kind, ...args);
    if (n === null)
        throw new Error(`the page has not asked ${[kind, ...args].join(' ')} — it asked ${JSON.stringify(m.api.asked())}`);
    m.api.answer(n);
    await rest(m);
}
const answer = (m, kind, ...args) => answerTo(m, 'find', kind, args);
async function open(mount, parts = START) {
    const m = mount({ parts });
    await rest(m);
    await answer(m, 'list');
    return m;
}
export const CORE = [
    {
        name: 'the page lists the stock room\'s parts when it opens, and again when it is asked to',
        async run({ mount }) {
            const m = await open(mount);
            expectEqual(shown(m.host), START, 'the page does not list the stock room\'s parts');
            expectEqual(text(m.host, '[data-total]'), '20 in stock', 'the page does not add up the parts');
            await read(m);
            await answer(m, 'list');
            expectEqual(shown(m.host), START, 'the page does not list the parts it read again');
            expectEqual(m.api.asked(), [['list'], ['list']], 'the page did not ask for the list as it opened and as it was asked to, and nothing else');
        },
    },
    {
        name: 'every change shows at once, and the page is not held while it waits',
        async run({ mount }) {
            const m = await open(mount);
            await more(m, 'Bolts');
            await less(m, 'Chains');
            await rename(m, 'Lamps', 'Lights');
            await add(m, 'Pumps');
            expectEqual(shown(m.host), [['Bolts', 13], ['Chains', 2], ['Lights', 5], ['Pumps', 0]], 'a change does not show before its answer');
            expectEqual(text(m.host, '[data-total]'), '20 in stock', 'the parts are not added up as they are shown');
            expectEqual(waiting(m.host), '4', 'the page does not say how many changes are waiting');
            await remove(m, 'Chains');
            expectEqual(shown(m.host), [['Bolts', 13], ['Lights', 5], ['Pumps', 0]], 'a part removed does not go before its answer');
            expectEqual(m.api.asked(), [['list'], ['put', 'p1', 1], ['put', 'p2', -1], ['rename', 'p3', 'Lights'], ['add', 'Pumps'], ['remove', 'p2']], 'each change is not asked once, when it is pressed');
            for (const n of m.api.waiting()) {
                m.api.answer(n);
                await rest(m);
            }
            expectEqual(shown(m.host), [['Bolts', 13], ['Lights', 5], ['Pumps', 0]], 'the changes do not stand once they are answered');
            expectEqual(waiting(m.host), '0', 'the page says changes are waiting where none is');
            expectEqual(m.api.asked().length, 6, 'the page asked something more once its changes were answered');
        },
    },
    {
        name: 'a change that is refused is gone, and the page says which it was',
        async run({ mount }) {
            const m = await open(mount);
            m.api.refuse('put', 'p1', 1);
            await more(m, 'Bolts');
            await rename(m, 'Chains', 'Links');
            await answer(m, 'put', 'p1', 1);
            expectEqual(shown(m.host), [['Bolts', 12], ['Links', 3], ['Lamps', 5]], 'the refused change is not gone, alone');
            expectEqual(said(m.host), 'refused: one more of Bolts', 'the page does not say which change was refused');
            expectEqual(waiting(m.host), '1', 'a refused change is counted among the ones waiting, or the other is not');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
