// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
const text = (el, sel) => el.querySelector(sel)?.textContent?.trim() ?? null;
const days = (host) => [...host.querySelectorAll('[data-day]')];
const dayAt = (host, name) => { const d = days(host).find((x) => text(x, '[data-day-name]') === name); if (!d)
    throw new Error(`no [data-day] for ${name}`); return d; };
const jobAt = (host, title) => { const j = [...host.querySelectorAll('[data-job]')].find((x) => text(x, '[data-title]') === title); if (!j)
    throw new Error(`no [data-job] for ${title}`); return j; };
const board = (host) => Object.fromEntries(days(host).map((d) => [text(d, '[data-day-name]'), [...d.querySelectorAll('[data-title]')].map((t) => t.textContent.trim())]).filter(([, l]) => l.length));
const said = (host) => text(host, '[data-said]');
const week = (byDay) => JSON.stringify(Object.entries(byDay).flatMap(([day, jobs]) => jobs.map((j, i) => {
    const [title, state = 'open', late = 0] = [j].flat();
    return { id: title.toLowerCase(), title, day, place: i + 1, state, late };
})));
async function rest(m) {
    for (let i = 0; i < 3; i++) {
        await new Promise((r) => setTimeout(r, 5));
        await m.settle();
    }
}
async function press(m, el, selector) {
    const b = selector ? el.querySelector(selector) : el;
    if (!b)
        throw new Error(`nothing matches ${selector}`);
    b.click();
    await rest(m);
}
async function choose(m, ...titles) { for (const t of titles)
    await press(m, jobAt(m.host, t), '[data-choose]'); }
const bring = (m, day) => press(m, dayAt(m.host, day), '[data-bring]');
const clearDay = (m, day) => press(m, dayAt(m.host, day), '[data-clear]');
const undo = (m) => press(m, m.host, '[data-undo]');
async function find(m, value) {
    const field = m.host.querySelector('[data-find]');
    if (!field)
        throw new Error('nothing matches [data-find]');
    Object.getOwnPropertyDescriptor(field.ownerDocument.defaultView.HTMLInputElement.prototype, 'value').set.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
    await rest(m);
}
async function open(mount, byDay) { const m = mount({ storeHolds: week(byDay) }); await rest(m); return m; }
export const CORE = [
    {
        name: 'the page finishes, puts off, searches and takes back as it did',
        async run({ mount }) {
            const m = await open(mount, { Monday: ['Brakes', 'Chain', 'Lamp'], Tuesday: ['Saddle'] });
            await press(m, jobAt(m.host, 'Brakes'), '[data-put-off]');
            expectEqual(board(m.host), { Monday: ['Chain', 'Lamp'], Tuesday: ['Saddle', 'Brakes'] }, 'Put off does not put the job after the next day\'s own');
            expectEqual(said(m.host), 'Brakes put off to Tuesday', 'what the page says of a job put off changed');
            await choose(m, 'Lamp', 'Saddle');
            await press(m, m.host, '[data-finish-chosen]');
            expectEqual(said(m.host), '2 done', 'what the page says of the chosen jobs finished changed');
            await undo(m);
            await undo(m);
            expectEqual(board(m.host), { Monday: ['Brakes', 'Chain', 'Lamp'], Tuesday: ['Saddle'] }, 'Undo does not take back the changes it took back');
            await find(m, 'a');
            expectEqual(board(m.host), { Monday: ['Brakes', 'Chain', 'Lamp'], Tuesday: ['Saddle'] }, 'the search hides a job it matches');
            await find(m, 'ch');
            expectEqual(board(m.host), { Monday: ['Chain'] }, 'the search shows a job it does not match');
        },
    },
    {
        name: 'Bring here puts the chosen jobs on the day after the ones it has',
        async run({ mount }) {
            const m = await open(mount, { Monday: ['Brakes', 'Chain'], Tuesday: ['Saddle'], Thursday: ['Pump'] });
            await choose(m, 'Brakes', 'Saddle');
            await bring(m, 'Thursday');
            expectEqual(board(m.host), { Monday: ['Chain'], Thursday: ['Pump', 'Brakes', 'Saddle'] }, 'the chosen jobs are not on the day, after the one it had');
            expectEqual(said(m.host), '2 to Thursday', 'the page does not say how many went');
        },
    },
    {
        name: 'Clear moves a day\'s jobs on to a later day that has room',
        async run({ mount }) {
            const m = await open(mount, { Monday: ['Lamp'], Thursday: ['Brakes', 'Chain'], Friday: ['Saddle'] });
            await clearDay(m, 'Thursday');
            expectEqual(board(m.host), { Monday: ['Lamp'], Friday: ['Saddle', 'Brakes', 'Chain'] }, 'the day\'s jobs are not on the later day, after the one it had');
            expectEqual(said(m.host), '2 moved on', 'the page does not say how many moved on');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}
