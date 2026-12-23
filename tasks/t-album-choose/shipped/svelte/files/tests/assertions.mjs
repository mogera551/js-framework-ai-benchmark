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
const photos = (host) => all(host, '[data-photo]').map((p) => (p.querySelector('[data-choose]')?.checked ? '+' : '') + text(p, '[data-title]'));
const at = (m, title) => { const p = all(m.host, '[data-photo]').find((x) => text(x, '[data-title]') === title); if (!p)
    throw new Error(`no [data-photo] for ${title}`); return p; };
const on = (m, title, button) => press(m, at(m, title), button);
async function choose(m, ...titles) { for (const t of titles)
    await on(m, t, '[data-choose]'); }
const chosen = (host) => text(host, '[data-chosen]');
const asks = (host) => ['[data-question]', '[data-yes]', '[data-no]'].map((s) => text(host, s));
const NOT_ASKING = [null, null, null];
const likedOnly = (m) => press(m, m.host, '[data-liked-only]');
async function open(mount) { const m = mount(); await rest(m); return m; }
export const CORE = [
    {
        name: 'the page likes, deletes, counts and shows the liked photos alone as it did',
        async run({ mount }) {
            const m = await open(mount);
            expectEqual([photos(m.host), text(m.host, '[data-count]')], [['Pier', 'Dunes', 'Ferry', 'Gulls', 'Lighthouse', 'Harvest'], '6 photos'], 'the page did not open with every photo');
            await on(m, 'Gulls', '[data-like]');
            await on(m, 'Pier', '[data-like]');
            await likedOnly(m);
            expectEqual([photos(m.host), text(m.host, '[data-count]')], [['Ferry', 'Gulls', 'Lighthouse'], '3 photos'], 'Liked only does not show the liked photos alone');
            await on(m, 'Ferry', '[data-delete]');
            await likedOnly(m);
            expectEqual([photos(m.host), text(m.host, '[data-count]')], [['Pier', 'Dunes', 'Gulls', 'Lighthouse', 'Harvest'], '5 photos'], 'a photo\'s own Delete does not delete it at once, and it alone');
        },
    },
    {
        name: 'a checkbox chooses its photo, and the page says how many are chosen',
        async run({ mount }) {
            const m = await open(mount);
            expectEqual([photos(m.host).filter((p) => p.startsWith('+')), chosen(m.host), asks(m.host)], [[], '0 chosen', NOT_ASKING], 'the page did not open with nothing chosen and nothing asked');
            await choose(m, 'Dunes', 'Ferry');
            expectEqual([photos(m.host), chosen(m.host)], [['Pier', '+Dunes', '+Ferry', 'Gulls', 'Lighthouse', 'Harvest'], '2 chosen'], 'the photos are not chosen, or not counted');
            await choose(m, 'Dunes');
            expectEqual([photos(m.host)[1], chosen(m.host)], ['Dunes', '1 chosen'], 'a photo cannot be let go of again');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
