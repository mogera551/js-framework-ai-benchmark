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
const rows = (host) => all(host, '[data-member]').map((r) => text(r, '[data-name]'));
const ways = (host) => ['name', 'town', 'joined'].map((h) => text(host, `[data-heading="${h}"] [data-way]`));
const sort = (m, heading) => press(m, m.host, `[data-heading="${heading}"]`);
const count = (host) => text(host, '[data-count]');
const none = (host) => text(host, '[data-none]');
async function open(mount) { const m = mount(); await rest(m); return m; }
const REGISTER = ['Paula', 'Henrik', 'Amara', 'Tomas', 'Bettina', 'Joao', 'Clara'];
export const CORE = [
    {
        name: 'the page opens with every member in the register\'s order, sorted by no heading',
        async run({ mount }) {
            const m = await open(mount);
            expectEqual(all(m.host, '[data-member]').map((r) => [text(r, '[data-name]'), text(r, '[data-town]'), text(r, '[data-joined]')]).slice(0, 2), [['Paula', 'Leeds', '2015'], ['Henrik', 'York', '2011']], 'a row does not hold its member\'s name, town and year');
            expectEqual([rows(m.host), ways(m.host)], [REGISTER, ['', '', '']], 'the rows did not open in the register\'s order with no heading marked');
            expectEqual([count(m.host), none(m.host)], ['7 of 7 members', null], 'the count is wrong, or the page says that no member matches');
        },
    },
    {
        name: 'pressing a heading sorts by it, the lowest first, and pressing it again turns the rows round',
        async run({ mount }) {
            const m = await open(mount);
            const up = ['Amara', 'Bettina', 'Clara', 'Henrik', 'Joao', 'Paula', 'Tomas'];
            await sort(m, 'name');
            expectEqual([rows(m.host), ways(m.host)], [up, ['up', '', '']], 'pressing Name did not sort by name from A, or did not say so');
            await sort(m, 'name');
            expectEqual([rows(m.host), ways(m.host)], [[...up].reverse(), ['down', '', '']], 'pressing Name again did not turn the rows round, or did not say so');
            await sort(m, 'name');
            expectEqual([rows(m.host), ways(m.host)], [up, ['up', '', '']], 'pressing Name a third time did not turn the rows back');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
