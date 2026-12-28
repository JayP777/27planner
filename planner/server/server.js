import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { RECIPES, BY_ID } from './recipes.js';
import { ITEMS, AISLES } from './items.js';
import { buildYear, PDF_MENU, addDays } from './plan.js';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const DATA = process.env.DATA_DIR || path.join(DIR, '../data');
const PORT = Number(process.env.PORT || 8127);
fs.mkdirSync(DATA, { recursive: true });
const VERSION = JSON.parse(fs.readFileSync(path.join(DIR, '../package.json'), 'utf8')).version;
let options = {}; try { options = JSON.parse(fs.readFileSync(path.join(DATA, 'options.json'), 'utf8')); } catch {}

/* ── database ── */
const db = new DatabaseSync(path.join(DATA, 'planner.db'));
db.exec(`PRAGMA foreign_keys=ON; PRAGMA synchronous=NORMAL; PRAGMA journal_mode=TRUNCATE;
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, username TEXT UNIQUE COLLATE NOCASE NOT NULL, name TEXT NOT NULL, pass TEXT NOT NULL, admin INT NOT NULL DEFAULT 0, settings TEXT NOT NULL DEFAULT '{}');
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INT NOT NULL);
CREATE TABLE IF NOT EXISTS plan(date TEXT, meal TEXT, recipe TEXT NOT NULL, PRIMARY KEY(date, meal)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS log(user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE, date TEXT, key TEXT, value, src TEXT NOT NULL DEFAULT 'm', PRIMARY KEY(user_id, date, key)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY, user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE, shared INT NOT NULL, title TEXT NOT NULL, date TEXT NOT NULL, time TEXT, repeat TEXT, note TEXT);
CREATE TABLE IF NOT EXISTS ticks(week TEXT, item TEXT, qty REAL, PRIMARY KEY(week, item)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS extras(id INTEGER PRIMARY KEY, week TEXT NOT NULL, text TEXT NOT NULL, done INT NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS kv(key TEXT PRIMARY KEY, value TEXT NOT NULL);`);
const cache = {};
const sql = q => (cache[q] ??= db.prepare(q));
const all = (q, ...a) => sql(q).all(...a), get = (q, ...a) => sql(q).get(...a), run = (q, ...a) => sql(q).run(...a);
const tx = fn => { db.exec('BEGIN'); try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } };
const kv = (k, d) => { const r = get('SELECT value FROM kv WHERE key=?', k); return r ? JSON.parse(r.value) : d; };
const setKv = (k, v) => run('INSERT INTO kv VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', k, JSON.stringify(v));
const YEAR = buildYear();
if (!kv('seeded')) tx(() => { for (const r of YEAR) run('INSERT OR IGNORE INTO plan VALUES(?,?,?)', ...r); setKv('seeded', true); });

/* ── auth ── */
const scrypt = promisify(crypto.scrypt);
const hashPw = async pw => { const salt = crypto.randomBytes(16); return salt.toString('hex') + ':' + (await scrypt(pw, salt, 32)).toString('hex'); };
const checkPw = async (pw, stored) => { const [s, h] = stored.split(':'); return crypto.timingSafeEqual(await scrypt(pw, Buffer.from(s, 'hex'), 32), Buffer.from(h, 'hex')); };
const DUMMY = await hashPw(crypto.randomUUID());
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const SESSION_DAYS = 60;
const noUsers = () => get('SELECT count(*) n FROM users').n === 0;
const setupCode = String(options.setup_code || process.env.SETUP_CODE || crypto.randomBytes(4).toString('hex'));
if (noUsers()) console.log(`\n  First run. Open the planner and create the first account.\n  Setup code: ${setupCode}\n`);

const attempts = new Map();
const limited = (key, max) => { const now = Date.now(), a = (attempts.get(key) || []).filter(t => now - t < 9e5); attempts.set(key, a); return a.length >= max; };
const fail = key => attempts.get(key)?.push(Date.now());
setInterval(() => { for (const k of attempts.keys()) if (!limited(k, 1)) attempts.delete(k); run('DELETE FROM sessions WHERE expires<?', Date.now()); }, 36e5).unref();

class Err extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const need = (ok, msg, status = 400) => { if (!ok) throw new Err(status, msg); };
const isDate = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
const text = (v, max, name) => { need(typeof v === 'string' && v.trim() && v.length <= max, `${name} is required (up to ${max} characters)`); return v.trim(); };
const pwOk = p => need(typeof p === 'string' && p.length >= 10 && p.length <= 200, 'Use a password of at least 10 characters');
const uname = u => { need(typeof u === 'string' && /^[\w.-]{2,30}$/.test(u), 'Usernames are 2–30 letters, numbers, dots or dashes'); return u; };
const pub = u => ({ id: u.id, username: u.username, name: u.name, admin: !!u.admin, settings: JSON.parse(u.settings) });

const cookie = (req, v, age) => `planner_sid=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${/https/.test(req.headers['x-forwarded-proto'] || '') ? '; Secure' : ''}`;
const sid = req => (req.headers.cookie || '').match(/(?:^|;\s*)planner_sid=([a-f0-9]{64})/)?.[1];
function login(ctx, id) {
  const t = crypto.randomBytes(32).toString('hex');
  run('INSERT INTO sessions VALUES(?,?,?)', sha(t), id, Date.now() + SESSION_DAYS * 864e5);
  ctx.res.setHeader('Set-Cookie', cookie(ctx.req, t, SESSION_DAYS * 86400));
}
function userOf(req) {
  const t = sid(req); if (!t) return null;
  return get('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?', sha(t), Date.now()) || null;
}
// nginx appends the real client to X-Forwarded-For, so only the last entry is trustworthy.
const ipOf = req => (req.headers['x-forwarded-for'] || '').split(',').pop().trim() || req.socket.remoteAddress;

/* ── Home Assistant (Samsung Health → Health Connect → companion app → here) ── */
const HA = process.env.SUPERVISOR_TOKEN ? { url: 'http://supervisor/core/api', token: process.env.SUPERVISOR_TOKEN }
  : process.env.HA_URL && process.env.HA_TOKEN ? { url: process.env.HA_URL.replace(/\/$/, '') + '/api', token: process.env.HA_TOKEN } : null;
const haGet = async p => {
  const r = await fetch(HA.url + p, { headers: { Authorization: 'Bearer ' + HA.token }, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw Error('Home Assistant answered ' + r.status); return r.json();
};
const METRICS = {
  steps: v => Math.round(v),
  weight: (v, u) => Math.round((/^g/i.test(u) ? v / 1000 : /^lb/i.test(u) ? v * 0.45359 : v) * 10) / 10,
  sleep: (v, u) => Math.round((/^h/i.test(u) ? v : /^s/i.test(u) ? v / 3600 : v / 60) * 10) / 10,
  hr: v => Math.round(v),
};
const localDate = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
async function syncHealth(only) {
  if (!HA) return 0; let n = 0;
  for (const u of only ? [only] : all('SELECT * FROM users')) {
    for (const [key, entity] of Object.entries(JSON.parse(u.settings).health || {})) {
      if (!METRICS[key] || !entity) continue;
      try {
        const s = await haGet('/states/' + encodeURIComponent(entity)), v = parseFloat(s.state);
        if (!Number.isFinite(v)) continue;
        // Filed under the day the sensor last updated, and never over something typed in by hand.
        run(`INSERT INTO log VALUES(?,?,?,?,'h') ON CONFLICT(user_id,date,key) DO UPDATE SET value=excluded.value WHERE src='h'`,
          u.id, localDate(s.last_updated), key, METRICS[key](v, s.attributes?.unit_of_measurement || '')); n++;
      } catch (e) { console.error(`health sync ${key}:`, e.message); }
    }
  }
  return n;
}
if (HA) { setTimeout(syncHealth, 5000).unref(); setInterval(syncHealth, 9e5).unref(); }

/* ── API ── */
const household = () => kv('household', { people: 2, helpings: {} });
const LIB = JSON.stringify({ recipes: RECIPES, items: ITEMS, aisles: AISLES });
const LOGKEY = /^(water|weight|steps|sleep|hr|note|ate:[BLD]|habit:[a-z0-9]{1,12})$/;
const checkLog = b => { need(isDate(b.date), 'Bad date'); need(LOGKEY.test(b.key), 'Bad key'); };
const sundayOf = d => { need(isDate(d) && new Date(d).getUTCDay() === 0, 'Week must be a Sunday'); return d; };
const range = q => { need(isDate(q.from) && isDate(q.to), 'Bad range'); return [q.from, q.to]; };
const eventRow = b => {
  need(isDate(b.date), 'Pick a date'); need(!b.time || /^([01]\d|2[0-3]):[0-5]\d$/.test(b.time), 'Bad time');
  need(['', 'weekly', 'monthly', 'yearly'].includes(b.repeat || ''), 'Bad repeat'); need(!b.note || (typeof b.note === 'string' && b.note.length <= 1000), 'Note is too long');
  return [b.shared ? 1 : 0, text(b.title, 120, 'A title'), b.date, b.time || null, b.repeat || null, b.note || null];
};
const open = {
  'GET /me': ({ req }) => { const u = userOf(req); return { user: u && pub(u), setup: noUsers(), ha: !!u && !!HA, version: u ? VERSION : undefined, household: u ? household() : undefined }; },
  async 'POST /setup'(ctx) {
    const { body: b, ip } = ctx; need(noUsers(), 'Already set up', 403); need(!limited('ip' + ip, 10), 'Too many tries. Wait 15 minutes.', 429);
    if (sha(String(b.code || '').trim()) !== sha(setupCode)) { fail('ip' + ip); throw new Err(403, 'That setup code is not right. It is in the planner log.'); }
    uname(b.username); pwOk(b.password); const name = text(b.name, 40, 'Your name'), hash = await hashPw(b.password);
    need(noUsers(), 'Already set up', 403);
    login(ctx, Number(run('INSERT INTO users(username,name,pass,admin) VALUES(?,?,?,1)', b.username, name, hash).lastInsertRowid)); return {};
  },
  async 'POST /login'(ctx) {
    const { body: b, ip } = ctx, user = String(b.username || '').toLowerCase().slice(0, 30);
    need(!limited('ip' + ip, 10) && !limited('u' + user, 30), 'Too many tries. Wait 15 minutes.', 429);
    const u = get('SELECT * FROM users WHERE username=?', user), ok = await checkPw(String(b.password || '').slice(0, 200), u ? u.pass : DUMMY);
    if (!u || !ok) { fail('ip' + ip); fail('u' + user); throw new Err(401, 'Wrong username or password'); }
    login(ctx, u.id); return {};
  },
};
const api = {
  'POST /logout': ctx => { run('DELETE FROM sessions WHERE token=?', sha(sid(ctx.req))); ctx.res.setHeader('Set-Cookie', cookie(ctx.req, '', 0)); return {}; },
  async 'POST /password'(ctx) {
    const { u, body: b } = ctx; need(!limited('p' + u.id, 10), 'Too many tries. Wait 15 minutes.', 429);
    if (!await checkPw(String(b.old || ''), u.pass)) { fail('p' + u.id); throw new Err(403, 'Current password is wrong'); }
    pwOk(b.password); run('UPDATE users SET pass=? WHERE id=?', await hashPw(b.password), u.id); run('DELETE FROM sessions WHERE user_id=?', u.id); login(ctx, u.id); return {};
  },
  'PUT /settings': ({ u, body: b }) => {
    const s = JSON.parse(u.settings);
    if (b.name !== undefined) run('UPDATE users SET name=? WHERE id=?', text(b.name, 40, 'Your name'), u.id);
    if (b.goal !== undefined) { need(b.goal >= 250 && b.goal <= 10000, 'Goal must be 250–10000 ml'); s.goal = Math.round(b.goal); }
    if (b.habits !== undefined) {
      need(Array.isArray(b.habits) && b.habits.length <= 12, 'Up to 12 habits');
      s.habits = b.habits.map(h => { need(/^[a-z0-9]{1,12}$/.test(h.id), 'Bad habit'); return { id: h.id, name: text(h.name, 40, 'A habit name') }; });
    }
    if (b.health !== undefined) {
      s.health = {}; for (const k of Object.keys(METRICS)) if (b.health[k]) { need(/^sensor\.[a-z0-9_]+$/.test(b.health[k]), 'Pick a sensor'); s.health[k] = b.health[k]; }
    }
    run('UPDATE users SET settings=? WHERE id=?', JSON.stringify(s), u.id); return pub(get('SELECT * FROM users WHERE id=?', u.id));
  },
  'PUT /household': ({ body: b }) => {
    const h = household();
    if (b.people !== undefined) { need(Number.isInteger(b.people) && b.people >= 1 && b.people <= 12, 'Servings must be 1–12'); h.people = b.people; }
    if (b.recipe !== undefined) { need(BY_ID[b.recipe], 'Unknown recipe'); need([1, 1.5, 2, 3].includes(b.helping), 'Bad helping'); if (b.helping === 1) delete h.helpings[b.recipe]; else h.helpings[b.recipe] = b.helping; }
    setKv('household', h); return h;
  },
  'GET /users': ({ u }) => { need(u.admin, 'Admins only', 403); return all('SELECT * FROM users').map(x => ({ id: x.id, username: x.username, name: x.name, admin: !!x.admin })); },
  async 'POST /users'({ u, body: b }) {
    need(u.admin, 'Admins only', 403); uname(b.username); pwOk(b.password); const name = text(b.name, 40, 'A name'), hash = await hashPw(b.password);
    need(!get('SELECT 1 FROM users WHERE username=?', b.username), 'That username is taken', 409);
    run('INSERT INTO users(username,name,pass) VALUES(?,?,?)', b.username, name, hash); return {};
  },
  async 'PUT /users'({ u, body: b }) {
    need(u.admin, 'Admins only', 403); pwOk(b.password); need(b.id !== u.id && get('SELECT 1 FROM users WHERE id=?', Number(b.id)), 'Use “Change password” for your own account');
    run('UPDATE users SET pass=? WHERE id=?', await hashPw(b.password), b.id); run('DELETE FROM sessions WHERE user_id=?', b.id); return {};
  },
  'GET /plan': ({ q }) => all('SELECT * FROM plan WHERE date BETWEEN ? AND ?', ...range(q)),
  'PUT /plan': ({ body: b }) => {
    need(isDate(b.date) && ['B', 'L', 'D', 'W'].includes(b.meal), 'Bad slot');
    if (!b.recipe) run('DELETE FROM plan WHERE date=? AND meal=?', b.date, b.meal);
    else { need(BY_ID[b.recipe], 'Unknown recipe'); run('INSERT INTO plan VALUES(?,?,?) ON CONFLICT DO UPDATE SET recipe=excluded.recipe', b.date, b.meal, b.recipe); }
    return {};
  },
  // swap a dish on every day it is planned for that meal in one prep week
  'PUT /plan/run': ({ body: b }) => {
    const sun = sundayOf(b.week); need(['B', 'L', 'D', 'W'].includes(b.meal) && BY_ID[b.from] && BY_ID[b.to], 'Bad swap');
    return { changed: Number(run('UPDATE plan SET recipe=? WHERE recipe=? AND meal=? AND date>? AND date<=?', b.to, b.from, b.meal, sun, addDays(sun, 7)).changes) };
  },
  'PUT /plan/variant': ({ body: b }) => {
    const sun = sundayOf(b.week), a = BY_ID[b.from], z = BY_ID[b.to]; need(a?.group && z?.group && a.group.id === z.group.id, 'Those are not variants of one recipe');
    return { changed: Number(run('UPDATE plan SET recipe=? WHERE recipe=? AND date>? AND date<=?', z.id, a.id, sun, addDays(sun, 7)).changes) };
  },
  'POST /plan/week': ({ body: b }) => {
    const sun = sundayOf(b.week), to = addDays(sun, 7);
    tx(() => {
      if (b.menu === 'pdf') for (const m of 'BLD') PDF_MENU[m].forEach((id, i) => run('INSERT INTO plan VALUES(?,?,?) ON CONFLICT DO UPDATE SET recipe=excluded.recipe', addDays(sun, i + 1), m, id));
      else {
        const rows = YEAR.filter(r => r[0] > sun && r[0] <= to); need(rows.length, 'There is no original plan for that week');
        run('DELETE FROM plan WHERE date>? AND date<=?', sun, to); for (const r of rows) run('INSERT INTO plan VALUES(?,?,?)', ...r);
      }
    });
    return {};
  },
  'GET /log': ({ u, q }) => all('SELECT date,key,value,src FROM log WHERE user_id=? AND date BETWEEN ? AND ?', u.id, ...range(q)),
  'PUT /log': ({ u, body: b }) => {
    checkLog(b);
    if (b.value === null || b.value === '') run('DELETE FROM log WHERE user_id=? AND date=? AND key=?', u.id, b.date, b.key);
    else {
      if (b.key === 'note') need(typeof b.value === 'string' && b.value.length <= 2000, 'Note is too long'); else need(typeof b.value === 'number' && b.value >= 0 && b.value < 200000, 'Enter a number');
      run(`INSERT INTO log VALUES(?,?,?,?,'m') ON CONFLICT DO UPDATE SET value=excluded.value, src='m'`, u.id, b.date, b.key, b.value);
    }
    return {};
  },
  'POST /water': ({ u, body: b }) => {
    checkLog({ ...b, key: 'water' }); need(Number.isFinite(b.ml) && Math.abs(b.ml) <= 5000, 'Bad amount');
    return get(`INSERT INTO log VALUES(?,?,'water',?,'m') ON CONFLICT DO UPDATE SET value=max(0,value+?) RETURNING value`, u.id, b.date, Math.max(0, b.ml), b.ml);
  },
  'GET /events': ({ u }) => all('SELECT e.*, u.name owner FROM events e JOIN users u ON u.id=e.user_id WHERE shared=1 OR user_id=?', u.id).map(({ user_id, ...e }) => ({ ...e, mine: user_id === u.id })),
  'POST /events': ({ u, body: b }) => { run('INSERT INTO events(user_id,shared,title,date,time,repeat,note) VALUES(?,?,?,?,?,?,?)', u.id, ...eventRow(b)); return {}; },
  'PUT /events': ({ u, body: b }) => {
    const e = get('SELECT * FROM events WHERE id=? AND (shared=1 OR user_id=?)', Number(b.id), u.id); need(e, 'Event not found', 404);
    const row = eventRow(b); if (e.user_id !== u.id) row[0] = 1;
    run('UPDATE events SET shared=?,title=?,date=?,time=?,repeat=?,note=? WHERE id=?', ...row, e.id); return {};
  },
  'DELETE /events': ({ u, q }) => { need(run('DELETE FROM events WHERE id=? AND (shared=1 OR user_id=?)', Number(q.id), u.id).changes, 'Event not found', 404); return {}; },
  'GET /shop': ({ q }) => { sundayOf(q.week); return { ticks: all('SELECT item,qty FROM ticks WHERE week=?', q.week), extras: all('SELECT id,text,done FROM extras WHERE week=? ORDER BY id', q.week) }; },
  'PUT /tick': ({ body: b }) => {
    sundayOf(b.week); need(typeof b.item === 'string' && b.item.length <= 60, 'Bad item');
    if (b.qty === null) run('DELETE FROM ticks WHERE week=? AND item=?', b.week, b.item);
    else { need(Number.isFinite(b.qty), 'Bad amount'); run('INSERT INTO ticks VALUES(?,?,?) ON CONFLICT DO UPDATE SET qty=excluded.qty', b.week, b.item, b.qty); }
    return {};
  },
  'POST /extras': ({ body: b }) => { run('INSERT INTO extras(week,text) VALUES(?,?)', sundayOf(b.week), text(b.text, 100, 'An item')); return {}; },
  'PUT /extras': ({ body: b }) => { run('UPDATE extras SET done=? WHERE id=?', b.done ? 1 : 0, Number(b.id)); return {}; },
  'DELETE /extras': ({ q }) => { run('DELETE FROM extras WHERE id=?', Number(q.id)); return {}; },
  async 'GET /ha/sensors'() {
    need(HA, 'Home Assistant is not connected', 409);
    try { return (await haGet('/states')).filter(s => /^sensor\..*(step|weight|sleep_dur|sleep|heart_rate)/.test(s.entity_id)).map(s => ({ id: s.entity_id, name: s.attributes.friendly_name || s.entity_id, state: s.state, unit: s.attributes.unit_of_measurement || '' })); }
    catch (e) { throw new Err(502, 'Could not reach Home Assistant: ' + e.message); }
  },
  'POST /ha/sync': async ({ u }) => ({ updated: await syncHealth(u) }),
};

/* ── http ── */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const files = {};
for (const f of fs.readdirSync(path.join(DIR, '../public'))) { const b = fs.readFileSync(path.join(DIR, '../public', f)); files['/' + f] = asset(b, TYPES[path.extname(f)]); }
// Proxies and phones may hold on to these files, so their address changes whenever their contents do.
const page = files['/index.html'].buf.toString().replace(/(href|src)="(app\.js|style\.css)"/g, (_, a, f) => `${a}="${f}?v=${files['/' + f].etag.slice(1, 11)}"`);
files['/'] = files['/index.html'] = asset(Buffer.from(page), TYPES['.html']);
const lib = asset(Buffer.from(LIB), 'application/json');
function asset(buf, type) { return { type, buf, gz: type === 'image/png' ? null : zlib.gzipSync(buf), etag: `"${sha(buf).slice(0, 20)}"` }; }
function sendAsset(req, res, a) {
  res.setHeader('ETag', a.etag); res.setHeader('Cache-Control', 'private, no-cache'); res.setHeader('Vary', 'Accept-Encoding');
  if (req.headers['if-none-match']?.replace(/^W\//, '') === a.etag) { res.writeHead(304); return res.end(); }
  const gz = a.gz && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  res.writeHead(200, { 'Content-Type': a.type, ...(gz && { 'Content-Encoding': 'gzip' }) }); res.end(req.method === 'HEAD' ? undefined : gz ? a.gz : a.buf);
}
const json = (res, status, o) => {
  let b = Buffer.from(JSON.stringify(o)); const gz = b.length > 1400 && /\bgzip\b/.test(res.req.headers['accept-encoding'] || ''); if (gz) b = zlib.gzipSync(b);
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...(gz && { 'Content-Encoding': 'gzip' }) }); res.end(b);
};
async function readBody(req) {
  let n = 0; const parts = [];
  for await (const c of req) { n += c.length; need(n <= 65536, 'Too large', 413); parts.push(c); }
  if (!n) return {};
  try { const b = JSON.parse(Buffer.concat(parts)); need(b && typeof b === 'object', 'Bad request'); return b; } catch { throw new Err(400, 'Bad request'); }
}
const server = http.createServer(async (req, res) => {
  try {
    res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Referrer-Policy', 'no-referrer'); res.setHeader('X-Robots-Tag', 'noindex');
    res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'self'; base-uri 'none'; form-action 'self'");
    const url = new URL(req.url, 'http://x'), p = url.pathname;
    if (p === '/health') return json(res, 200, { ok: true });
    if (!p.startsWith('/api/')) { const f = Object.hasOwn(files, p) && files[p]; if (!f || !['GET', 'HEAD'].includes(req.method)) { res.writeHead(404); return res.end('Not found'); } return sendAsset(req, res, f); }
    // Browsers cannot send this header cross-site without permission, which blocks forged requests.
    need(req.method === 'GET' || req.headers['x-planner'] === '1', 'Bad request', 403);
    const route = `${req.method} ${p.slice(4)}`, ctx = { req, res, q: Object.fromEntries(url.searchParams), ip: ipOf(req) };
    const pubFn = Object.hasOwn(open, route) && open[route];
    if (!pubFn) { ctx.u = userOf(req); need(ctx.u, 'Please sign in', 401); }
    if (route === 'GET /library') return sendAsset(req, res, lib);
    const fn = pubFn || (Object.hasOwn(api, route) && api[route]); need(fn, 'Not found', 404);
    if (req.method !== 'GET') ctx.body = await readBody(req);
    json(res, 200, await fn(ctx) ?? {});
  } catch (e) {
    if (!(e instanceof Err)) console.error(e);
    if (!res.headersSent) json(res, e.status || 500, { error: e instanceof Err ? e.message : 'Something went wrong' }); else res.end();
  }
});
server.listen(PORT, () => console.log(`Planner on port ${PORT}${HA ? ', Home Assistant connected' : ''}`));
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { server.close(); db.close(); process.exit(0); });
