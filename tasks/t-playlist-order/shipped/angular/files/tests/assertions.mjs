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
const songs = (host) => all(host, '[data-song]').map((s) => text(s, '[data-title]'));
const at = (m, title) => { const s = all(m.host, '[data-song]').find((x) => text(x, '[data-title]') === title); if (!s)
    throw new Error(`no [data-song] for ${title}`); return s; };
const playing = (host) => [text(host, '[data-now]'), all(host, '[data-song]').filter((s) => text(s, '[data-mark]') === 'playing').map((s) => text(s, '[data-title]'))];
const is = (title) => [title, title === '' ? [] : [title]];
const on = (m, title, button) => press(m, at(m, title), button);
const next = (m) => press(m, m.host, '[data-next]');
async function open(mount) { const m = mount(); await rest(m); return m; }
const LIST = ['Harbour', 'Lanterns', 'Slow Train', 'Copper Sky', 'Last Orders'];
export const CORE = [
    {
        name: 'the page plays, goes on to the next song and stops after the last as it did',
        async run({ mount }) {
            const m = await open(mount);
            expectEqual([songs(m.host), playing(m.host)], [LIST, is('')], 'the page did not open with its songs and nothing playing');
            await next(m);
            expectEqual(playing(m.host), is(''), 'Next did something with nothing playing');
            await on(m, 'Copper Sky', '[data-play]');
            expectEqual(playing(m.host), is('Copper Sky'), 'Play does not play its song');
            await next(m);
            expectEqual(playing(m.host), is('Last Orders'), 'Next does not go on to the song below');
            await next(m);
            expectEqual(playing(m.host), is(''), 'the page does not stop after the last song');
        },
    },
    {
        name: 'Move up and Move down move a song one place',
        async run({ mount }) {
            const m = await open(mount);
            await on(m, 'Slow Train', '[data-up]');
            expectEqual(songs(m.host), ['Harbour', 'Slow Train', 'Lanterns', 'Copper Sky', 'Last Orders'], 'Move up did not move the song one place up');
            await on(m, 'Harbour', '[data-down]');
            expectEqual(songs(m.host), ['Slow Train', 'Harbour', 'Lanterns', 'Copper Sky', 'Last Orders'], 'Move down did not move the song one place down');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
