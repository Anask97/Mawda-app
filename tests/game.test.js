import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../server/db.js';
import { createApp } from '../server/app.js';
import { clock } from '../server/time.js';
import { ITEMS } from '../shared/content.js';

let server, base, db;
const realNow = clock.now;
const DAY = 86400000;

before(async () => {
  db = openDb(':memory:');
  server = createApp(db).listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => { server.close(); clock.now = realNow; });

function client() {
  let cookie = '';
  const call = async (method, path, body) => {
    const res = await fetch(base + path, {
      method,
      headers: { 'content-type': 'application/json', cookie },
      body: body ? JSON.stringify(body) : undefined,
    });
    const set = res.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0];
    const data = await res.json().catch(() => null);
    return { status: res.status, data };
  };
  return {
    get: (p) => call('GET', p), post: (p, b) => call('POST', p, b ?? {}),
    put: (p, b) => call('PUT', p, b), del: (p, b) => call('DELETE', p, b ?? {}),
  };
}

function payloadFor(round) {
  const item = ITEMS[round.items[0]];
  switch (round.type) {
    case 'guess': return item.opts ? { answer: 0, guess: 1 } : { answer: 'my answer', guess: 'my guess' };
    case 'scenario': return { answer: 0, guess: 2, note: '' };
    case 'quickfire': return { picks: round.items.map((id) => (ITEMS[id].kind === 'likely' ? { who: 'me' } : { mine: 'a', guess: 'b' })) };
    case 'memory': return { text: 'a memory', story: true };
    default: return { text: 'kind words' };
  }
}

let A, B;
test('sign up and pair with an invite code', async () => {
  A = client(); B = client();
  assert.equal((await A.post('/api/auth/signup', { name: 'Omar', username: 'omar', password: 'longpassword', gender: 'm' })).status, 200);
  assert.equal((await B.post('/api/auth/signup', { name: 'Layla', username: 'layla', password: 'longpassword', gender: 'f' })).status, 200);
  assert.equal((await A.get('/api/today')).status, 409, 'not paired yet');
  const inv = await A.post('/api/pair/invite');
  assert.match(inv.data.code, /^[A-Z0-9]{6}$/);
  assert.equal((await A.post('/api/pair/join', { code: inv.data.code })).status, 400, 'cannot join own code');
  const joined = await B.post('/api/pair/join', { code: inv.data.code.toLowerCase(), tz: 'Asia/Amman' });
  assert.equal(joined.status, 200);
  assert.equal(joined.data.partner.name, 'Omar');
  assert.equal((await A.get('/api/me')).data.partner.name, 'Layla');
});

test('a partner can never tell whether the other has played', async () => {
  const before = (await B.get('/api/today')).data;
  const tA = (await A.get('/api/today')).data;
  assert.equal(tA.round.id, before.round.id, 'same shared round');

  const r = await A.post(`/api/rounds/${tA.round.id}/entry`, payloadFor(tA.round));
  assert.equal(r.status, 200);
  assert.equal(r.data.status, 'sealed');
  assert.equal(r.data.theirs, undefined);

  const afterView = (await B.get('/api/today')).data;
  assert.deepEqual(afterView, before, "B's view is byte-identical before and after A played");
  const roundB = (await B.get(`/api/rounds/${tA.round.id}`)).data;
  assert.equal(roundB.status, 'open');
  assert.equal(JSON.stringify(roundB).includes('my answer'), false);
});

test('reveal only when both have played; entries are sealed', async () => {
  const t = (await B.get('/api/today')).data;
  const r = await B.post(`/api/rounds/${t.round.id}/entry`, payloadFor(t.round));
  assert.equal(r.data.status, 'revealed');
  assert.ok(r.data.theirs, 'B now sees A');
  const a = (await A.get(`/api/rounds/${t.round.id}`)).data;
  assert.equal(a.status, 'revealed');
  assert.ok(a.theirs);
  assert.equal((await A.post(`/api/rounds/${t.round.id}/entry`, payloadFor(t.round))).status, 409);
  const g = (await A.get('/api/garden')).data;
  assert.equal(g.total, 1);
  assert.equal(g.state, 'growing');
});

test('private reflections and gratitude are owner-only', async () => {
  await A.put('/api/private/reflection', { didWell: 'made dinner', repair: 'be more patient' });
  await A.post('/api/private/gratitude', { text: 'grateful for her laugh' });
  const mine = (await A.get('/api/private/reflection')).data;
  assert.equal(mine.today.didWell, 'made dinner');
  const theirs = (await B.get('/api/private/reflection')).data;
  assert.equal(theirs.today, null);
  assert.deepEqual((await B.get('/api/private/gratitude')).data, []);
  const gid = (await A.get('/api/private/gratitude')).data[0].id;
  assert.equal((await B.post(`/api/private/gratitude/${gid}/share`)).status, 404, 'cannot share someone else\'s note');
  assert.equal((await A.post(`/api/private/gratitude/${gid}/share`)).status, 200);
  const gifts = (await B.get('/api/gifts')).data.received;
  assert.equal(gifts.length, 1);
  assert.equal(gifts[0].text, null, 'words stay wrapped until opened');
  const opened = (await B.post(`/api/gifts/${gifts[0].id}/open`)).data;
  assert.equal(opened.text, 'grateful for her laugh');
});

test('the garden rests instead of dying, and welcomes them back', async () => {
  clock.now = () => realNow() + 5 * DAY;
  const g = (await A.get('/api/garden')).data;
  assert.equal(g.state, 'resting');
  assert.equal(g.total, 1, 'nothing is ever lost');
  const t = (await A.get('/api/today')).data;
  assert.ok(t.catchUp.length === 0, 'old rounds drift away quietly');
  await A.post(`/api/rounds/${t.round.id}/entry`, payloadFor(t.round));
  const r = await B.post(`/api/rounds/${t.round.id}/entry`, payloadFor(t.round));
  assert.equal(r.data.welcomeBack, true);
  assert.equal((await A.get('/api/garden')).data.state, 'growing');
  assert.equal((await A.get('/api/garden')).data.total, 2);
});

test('completing a chapter advances the journey with a celebration', async () => {
  for (let d = 6; d <= 9; d++) {
    clock.now = () => realNow() + d * DAY;
    const t = (await A.get('/api/today')).data;
    await A.post(`/api/rounds/${t.round.id}/entry`, payloadFor(t.round));
    await B.post(`/api/rounds/${t.round.id}/entry`, payloadFor(t.round));
  }
  const j = (await A.get('/api/journey')).data;
  assert.equal(j.chapters[0].complete, true);
  assert.equal(j.current, 'knowing');
  assert.equal(j.chapters[1].unlocked, true);
  const t = (await A.get('/api/today')).data;
  assert.equal(t.celebrations.length, 1);
  await A.post('/api/seen', { key: 'm:chapter:communication' });
  assert.equal((await A.get('/api/today')).data.celebrations.length, 0);
  assert.equal((await B.get('/api/today')).data.celebrations.length, 1, 'each spouse gets their own celebration');
  // Nothing is walled off: any chapter can be opened early.
  assert.equal((await A.post('/api/journey/chapter', { chapter: 'faith' })).data.current, 'faith');
});

test('rounds rotate content without repeating', async () => {
  const rows = db.prepare('SELECT items FROM rounds').all().flatMap((r) => JSON.parse(r.items));
  assert.equal(new Set(rows).size, rows.length);
});

test('demo couple: the reveal opens the moment you play', async () => {
  clock.now = realNow;
  const D = client();
  const me = (await D.post('/api/demo', { lang: 'en', tz: 'UTC' })).data;
  assert.equal(me.partner.name, 'Layla');
  const t = (await D.get('/api/today')).data;
  assert.equal(t.round.status, 'open');
  assert.equal(t.giftsWaiting, 1);
  assert.equal(t.garden.state, 'resting');
  const r = await D.post(`/api/rounds/${t.round.id}/entry`, { answer: 'tea', guess: 'dinner' });
  assert.equal(r.data.status, 'revealed');
  assert.equal(r.data.welcomeBack, true);
  const v = await D.post(`/api/rounds/${t.round.id}/verdict`, { verdict: 'yes' });
  assert.equal(v.data.myVerdict, 'yes');
  const story = (await D.get('/api/story')).data;
  assert.equal(story.memories.length, 1);
  const sw = await D.post('/api/demo/switch');
  assert.equal(sw.data.user.name, 'Layla');
  assert.equal((await A.post('/api/demo/switch')).status, 403, 'real couples cannot switch');
});

test('deleting an account removes the couple data', async () => {
  assert.equal((await A.del('/api/account', { password: 'nope' })).status, 401);
  assert.equal((await A.del('/api/account', { password: 'longpassword' })).status, 200);
  assert.equal((await B.get('/api/today')).status, 409);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM reflections').get().n, 0);
});
