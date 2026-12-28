// Runs the real server on a spare port with a temporary database and a stand-in Home Assistant.
import test from 'node:test'; import assert from 'node:assert/strict'; import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process';
import { buildYear } from '../server/plan.js'; import { BY_ID, RECIPES } from '../server/recipes.js';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'planner-')), PORT = 18127, U = `http://127.0.0.1:${PORT}/api/`;
const now = new Date().toISOString();
const states = [['steps', '8123', 'steps'], ['weight', '81500', 'g'], ['sleep_duration', '450', 'min']].map(([k, state, unit]) => ({ entity_id: 'sensor.phone_' + k, state, last_updated: now, attributes: { unit_of_measurement: unit, friendly_name: k } }));
const ha = http.createServer((q, r) => { const id = q.url.split('/states/')[1]; r.end(JSON.stringify(q.headers.authorization !== 'Bearer tok' ? {} : id ? states.find(s => s.entity_id === id) : [...states, { entity_id: 'sensor.alarm', state: 'x', attributes: {} }])); });
let srv;
const call = async (m, p, body, c = '', h = {}) => { const r = await fetch(U + p, { method: m, headers: { 'X-Planner': '1', cookie: c, ...h }, body: body && JSON.stringify(body) }); return { s: r.status, j: await r.json(), c: (r.headers.get('set-cookie') || '') }; };
const jar = r => r.c.split(';')[0];
test.before(async () => {
  await new Promise(r => ha.listen(18128, r));
  srv = spawn(process.execPath, [path.join(import.meta.dirname, '../server/server.js')], { env: { ...process.env, DATA_DIR: dir, PORT, SETUP_CODE: 'letmein', HA_URL: 'http://127.0.0.1:18128', HA_TOKEN: 'tok' }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise(r => srv.stdout.on('data', d => /on port/.test(d) && r()));
});
test.after(async () => { const gone = new Promise(r => srv.on('exit', r)); srv.kill(); ha.close(); ha.closeAllConnections(); await gone; fs.rmSync(dir, { recursive: true, force: true }); });

test('plan covers every meal of the year', () => {
  const y = buildYear(), key = new Set(y.map(r => r[0] + r[1]));
  for (let t = Date.UTC(2027, 0, 4); t <= Date.UTC(2027, 11, 31); t += 864e5) for (const m of 'BLD') assert(key.has(new Date(t).toISOString().slice(0, 10) + m));
  for (const r of RECIPES.filter(r => r.plan)) assert(y.some(x => x[2] === r.id), r.id + ' never planned');
  for (const [d, m, id] of y) assert(BY_ID[id].meals.includes(m), `${d} ${id}`);
});
test('recipes are metric', () => {
  for (const r of RECIPES) for (const t of [...r.steps, r.tip, r.frz, r.prepAhead, r.unit]) assert.doesNotMatch(t || '', /°F|\btbsp|\btsp|teaspoon|tablespoon|\boz\b|\blbs?\b|\binch|[\d¼⅓½]+ cups? of/, r.id);
});
test('full flow', async () => {
  for (const p of ['library', 'plan?from=2027-01-01&to=2027-01-02', 'events', 'log?from=2027-01-01&to=2027-01-02', 'ha/sensors', 'users']) assert.equal((await call('GET', p)).s, 401, p);
  const me = { username: 'one', name: 'One', password: 'longenough1' };
  assert.equal((await call('POST', 'setup', { ...me, code: 'nope' })).s, 403);
  let r = await call('POST', 'setup', { ...me, code: 'letmein' }, '', { 'x-forwarded-proto': 'https' }); assert.equal(r.s, 200); assert.match(r.c, /HttpOnly; SameSite=Lax.*Secure/); const a = jar(r);
  assert.equal((await call('POST', 'setup', { ...me, username: 'x2', code: 'letmein' })).s, 403);
  assert.equal((await call('POST', 'water', { date: '2027-01-05', ml: 250 }, a, { 'X-Planner': '0' })).s, 403);
  assert.equal((await call('POST', 'users', { username: 'two', name: 'Two', password: 'short' }, a)).s, 400);
  assert.equal((await call('POST', 'users', { username: 'two', name: 'Two', password: 'longenough2' }, a)).s, 200);
  r = await call('POST', 'login', { username: 'TWO', password: 'longenough2' }); assert.equal(r.s, 200); const b = jar(r);
  assert.equal((await call('GET', 'users', null, b)).s, 403);
  // water adds up per person and never goes below zero
  await call('POST', 'water', { date: '2027-01-05', ml: 250 }, a); assert.equal((await call('POST', 'water', { date: '2027-01-05', ml: 500 }, a)).j.value, 750);
  assert.equal((await call('GET', 'log?from=2027-01-05&to=2027-01-05', null, b)).j.length, 0);
  assert.equal((await call('POST', 'water', { date: '2027-01-05', ml: -5000 }, a)).j.value, 0);
  // private and shared events
  await call('POST', 'events', { title: 'Secret', date: '2027-02-01', shared: false }, a); await call('POST', 'events', { title: 'Dinner', date: '2027-02-01', shared: true }, a);
  r = (await call('GET', 'events', null, b)).j; assert.deepEqual(r.map(e => e.title), ['Dinner']);
  const secret = (await call('GET', 'events', null, a)).j.find(e => e.title === 'Secret').id; assert.equal((await call('DELETE', 'events?id=' + secret, null, b)).s, 404);
  // plan and shopping are shared
  await call('PUT', 'plan', { date: '2027-01-12', meal: 'D', recipe: 'lentil' }, a);
  const slot = async () => (await call('GET', 'plan?from=2027-01-12&to=2027-01-12', null, b)).j.find(x => x.meal === 'D').recipe;
  assert.equal(await slot(), 'lentil'); assert.equal((await call('POST', 'plan/week', { week: '2027-01-10', menu: 'reset' }, a)).s, 200); assert.notEqual(await slot(), 'lentil');
  assert.equal((await call('PUT', 'plan', { date: '2027-01-12', meal: 'D', recipe: 'constructor' }, a)).s, 400);
  // a run swap changes every day of that dish, for that meal and week only
  assert.equal((await call('PUT', 'plan/run', { week: '2027-01-10', meal: 'D', from: 'meatballs', to: 'nope' }, a)).s, 400);
  assert.equal((await call('PUT', 'plan/run', { week: '2027-01-10', meal: 'D', from: 'meatballs', to: 'gyros' }, a)).j.changed, 4);
  assert.deepEqual((await call('GET', 'plan?from=2027-01-11&to=2027-01-17', null, b)).j.filter(x => x.meal === 'D').map(x => x.recipe), ['chickpea', 'chickpea', 'chickpea', 'gyros', 'gyros', 'gyros', 'gyros']);
  // changing a variant touches only that recipe in that week
  const muffins = async (from, to) => (await call('GET', `plan?from=${from}&to=${to}`, null, b)).j.filter(x => x.meal === 'B').map(x => x.recipe);
  assert.equal((await call('PUT', 'plan/variant', { week: '2027-01-03', from: 'muffins', to: 'lentil' }, a)).s, 400);
  assert.equal((await call('PUT', 'plan/variant', { week: '2027-01-03', from: 'muffins', to: 'muffins-choc' }, a)).j.changed, 4);
  assert.deepEqual(await muffins('2027-01-04', '2027-01-06'), ['muffins-choc', 'berryoats', 'muffins-choc']); assert((await muffins('2027-01-11', '2027-12-31')).includes('muffins'));
  await call('PUT', 'tick', { week: '2027-01-10', item: 'onion', qty: 3 }, a); assert.equal((await call('GET', 'shop?week=2027-01-10', null, b)).j.ticks[0].qty, 3);
  // health sync: converted, and typed values win
  assert.equal((await call('GET', 'ha/sensors', null, a)).j.length, 3);
  await call('PUT', 'settings', { health: { steps: 'sensor.phone_steps', weight: 'sensor.phone_weight', sleep: 'sensor.phone_sleep_duration' } }, a);
  assert.equal((await call('POST', 'ha/sync', {}, a)).j.updated, 3);
  const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, logs = async () => Object.fromEntries((await call('GET', `log?from=${day}&to=${day}`, null, a)).j.map(x => [x.key, x.value]));
  assert.deepEqual(await logs(), { steps: 8123, weight: 81.5, sleep: 7.5 });
  await call('PUT', 'log', { date: day, key: 'weight', value: 80 }, a); await call('POST', 'ha/sync', {}, a); assert.equal((await logs()).weight, 80);
  // static files only, no escaping the folder
  for (const p of ['/server/server.js', '/..%2fserver/server.js', '/planner.db', '/__proto__']) assert.equal((await fetch(`http://127.0.0.1:${PORT}${p}`)).status, 404);
  // the page links to versioned files, so a caching proxy cannot serve an old release
  const page = await fetch(`http://127.0.0.1:${PORT}/`), links = (await page.text()).match(/(app\.js|style\.css)\?v=[a-f0-9]{10}/g);
  assert.equal(links.length, 2); assert.match(page.headers.get('cache-control'), /no-cache/);
  for (const l of links) assert.equal((await fetch(`http://127.0.0.1:${PORT}/${l}`)).status, 200);
  // password change signs out other sessions; guessing gets blocked
  const a2 = jar(await call('POST', 'login', { username: 'one', password: 'longenough1' }));
  assert.equal((await call('POST', 'password', { old: 'longenough1', password: 'longenough9' }, a)).s, 200); assert.equal((await call('GET', 'events', null, a2)).s, 401);
  const codes = []; for (let i = 0; i < 12; i++) codes.push((await call('POST', 'login', { username: 'one', password: 'bad' }, '', { 'x-forwarded-for': `9.9.9.${i}, 5.5.5.5` })).s);
  assert.deepEqual([codes[0], codes[9], codes[10]], [401, 401, 429]);
});
