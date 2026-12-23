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
const seats = (host) => all(host, '[data-seat]').map((s) => `${text(s, '[data-seat-name]')} ${text(s, '[data-seat-state]')}`);
const seat = (m, name) => { const s = all(m.host, '[data-seat]').find((x) => text(x, '[data-seat-name]') === name); if (!s)
    throw new Error(`no [data-seat] for ${name}`); return s; };
const stateOf = (m, name) => text(seat(m, name), '[data-seat-state]');
const picks = (host) => all(host, '[data-pick]').map((p) => p.textContent.trim());
const cost = (host) => text(host, '[data-cost]');
const said = (host) => text(host, '[data-said]');
async function pick(m, ...names) { for (const n of names)
    await press(m, seat(m, n)); }
async function open(mount) { const m = mount(); await rest(m); return m; }
const OPENED = ['A1 free', 'A2 free', 'A3 taken', 'A4 free', 'B1 free', 'B2 taken', 'B3 free', 'B4 free', 'C1 free', 'C2 free', 'C3 free', 'C4 taken'];
export const CORE = [
    {
        name: 'the page opens with every seat as the hall has it, nothing picked, a cost of nothing and nothing said',
        async run({ mount }) {
            const m = await open(mount);
            expectEqual(seats(m.host), OPENED, 'the seats are not the hall\'s, in its order and as they stand in it');
            expectEqual([picks(m.host), cost(m.host), said(m.host)], [[], '0', ''], 'the page did not open with nothing picked, a cost of 0 and nothing said');
        },
    },
    {
        name: 'pressing a free seat picks it, and pressing it again makes it free',
        async run({ mount }) {
            const m = await open(mount);
            await pick(m, 'B1');
            expectEqual([stateOf(m, 'B1'), picks(m.host), cost(m.host)], ['picked', ['B1'], '9'], 'the pressed seat is not picked, listed and paid for');
            expectEqual(seats(m.host).filter((s) => s.endsWith('picked')), ['B1 picked'], 'pressing one seat picked another');
            await pick(m, 'B1');
            expectEqual([seats(m.host), picks(m.host), cost(m.host)], [OPENED, [], '0'], 'pressing a picked seat did not make it free again');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
