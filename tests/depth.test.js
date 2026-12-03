import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../server/db.js';
import { createApp } from '../server/app.js';
import { LOVE_MENU, LOAD_ITEMS, matchCases, cleanShare, CASES } from '../shared/depth.js';
import { render } from '../shared/render.js';
import * as depth from '../shared/depth.js';

let server, base;
before(async () => {
  server = createApp(openDb(':memory:')).listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

function client() {
  let cookie = '';
  const call = async (method, path, body) => {
    const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json', cookie }, body: body ? JSON.stringify(body) : undefined });
    const set = res.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0];
    return { status: res.status, data: await res.json().catch(() => null) };
  };
  return { get: (p) => call('GET', p), post: (p, b) => call('POST', p, b ?? {}), del: (p) => call('DELETE', p, {}) };
}

let A, B;
test('pair', async () => {
  A = client(); B = client();
  await A.post('/api/auth/signup', { name: 'Sami', username: 'sami', password: 'longpassword', gender: 'm' });
  await B.post('/api/auth/signup', { name: 'Reem', username: 'reem', password: 'longpassword', gender: 'f' });
  const inv = await A.post('/api/pair/invite');
  assert.equal((await B.post('/api/pair/join', { code: inv.data.code })).status, 200);
});

test('a repair reveals only when both have shared, and only the ticked sections', async () => {
  assert.equal((await A.post('/api/repairs', { topic: 'nope', share: { facts: 'x' } })).status, 400);
  assert.equal((await A.post('/api/repairs', { topic: 'money', share: {} })).status, 400, 'must bring something');
  const opened = await A.post('/api/repairs', { topic: 'money', share: { facts: 'We argued about the car.', feelings: ['hurt', 'bogus'], needs: ['heard'], part: 'I raised my voice.', secret: 'x' } });
  assert.equal(opened.status, 200);
  const r = opened.data;
  assert.equal(r.status, 'sealed');
  assert.deepEqual(r.mine.feelings, ['hurt'], 'unknown ids dropped');
  assert.equal(r.mine.secret, undefined, 'unknown fields dropped');

  const seen = await B.get(`/api/repairs/${r.id}`);
  assert.equal(seen.data.status, 'open');
  assert.equal(seen.data.theirs, null, "the opener's words wait until B shares");
  assert.equal(seen.data.openedByMe, false);
  assert.equal((await B.post(`/api/repairs/${r.id}/close`)).status, 409, 'cannot close before reveal');
  assert.equal((await B.del(`/api/repairs/${r.id}`)).status, 403, 'only the opener may withdraw');

  const shared = await B.post(`/api/repairs/${r.id}/share`, { story: 'I thought he did not trust me.', ask: 'Decide big things together.' });
  assert.equal(shared.data.status, 'revealed');
  assert.equal(shared.data.theirs.part, 'I raised my voice.');
  assert.equal((await B.post(`/api/repairs/${r.id}/share`, { story: 'again' })).status, 409);
  const a = await A.get(`/api/repairs/${r.id}`);
  assert.equal(a.data.theirs.ask, 'Decide big things together.');
  assert.equal(a.data.theirs.facts, undefined, 'unticked sections are never sent');
  assert.equal((await A.del(`/api/repairs/${r.id}`)).status, 409, 'no withdrawing after reveal');
  assert.equal((await A.post(`/api/repairs/${r.id}/close`)).data.closed, true);
  assert.equal((await B.get('/api/repairs')).data.length, 1);
});

test("an exercise view is byte-identical whether or not the spouse has submitted", async () => {
  const love = (top) => ({ mine: Object.fromEntries(LOVE_MENU.map((l, i) => [l.id, l.id === top ? 5 : (i % 3) + 1])), guess: ['words', 'time'] });
  assert.equal((await A.post('/api/insight/love', { mine: { words: 9 }, guess: [] })).status, 400);
  const before = JSON.stringify((await B.get('/api/insight/love')).data);
  const beforeSummary = JSON.stringify((await B.get('/api/insight')).data);
  assert.equal((await A.post('/api/insight/love', love('help'))).data.status, 'sealed');
  assert.equal(JSON.stringify((await B.get('/api/insight/love')).data), before);
  assert.equal(JSON.stringify((await B.get('/api/insight')).data), beforeSummary);
  assert.equal((await A.post('/api/insight/love', love('help'))).status, 409);
  const done = await B.post('/api/insight/love', love('time'));
  assert.equal(done.data.status, 'revealed');
  assert.equal(done.data.theirs.mine.help, 5);
  assert.equal((await A.get('/api/insight/love')).data.theirs.mine.time, 5);
  // a retake starts a fresh round and keeps the last reveal visible
  const again = await A.post('/api/insight/love', love('close'));
  assert.equal(again.data.status, 'sealed');
  assert.equal(again.data.last.theirs.mine.time, 5);
});

test('load & roles validates every item', async () => {
  const now = Object.fromEntries(LOAD_ITEMS.map((it) => [it.id, 'me']));
  const ideal = Object.fromEntries(LOAD_ITEMS.map((it) => [it.id, 'both']));
  assert.equal((await A.post('/api/insight/load', { now, ideal: {} })).status, 400);
  assert.equal((await A.post('/api/insight/load', { now: { ...now, kids: 'na' }, ideal })).status, 200);
  const b = await B.post('/api/insight/load', { now, ideal });
  assert.equal(b.data.status, 'revealed');
  assert.equal(b.data.theirs.now.earn, 'me');
});

test('case matching is transparent and every case renders cleanly', () => {
  const [top] = matchCases({ topic: 'inlaws', horsemen: ['stonewalling', 'defensiveness'], pattern: 'withdraw' });
  assert.equal(top.case.id, 'c02');
  assert.deepEqual(top.why, ['topic', 'horsemen', 'pattern']);
  assert.equal(cleanShare({ facts: '   ' }), null);
  const people = [{ name: 'A', gender: 'm' }, { name: 'B', gender: 'f' }];
  const walk = (v, out) => {
    if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) v.forEach((x) => walk(x, out));
    else if (v && typeof v === 'object') Object.values(v).forEach((x) => walk(x, out));
    return out;
  };
  const all = walk(Object.values(depth).filter((v) => typeof v === 'object'), []);
  assert.ok(CASES.length >= 12);
  for (const viewer of people) for (const s of all) {
    const out = render(s, { viewer, partner: people.find((p) => p !== viewer) });
    assert.ok(!/[{}|]/.test(out), `leftover token in: ${out}`);
  }
});
