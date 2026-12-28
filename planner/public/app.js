/* 2027 Planner front end. No framework, no build step. */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const main = $('#main'), nav = $('#nav'), dlg = $('#dlg'), tip = $('#tip');

/* ── dates: plain YYYY-MM-DD strings, maths in UTC ── */
const DAY = 864e5, FIRST = '2027-01-03', LAST = '2027-12-26';
const iso = t => new Date(t).toISOString().slice(0, 10);
const add = (d, n) => iso(Date.parse(d) + n * DAY);
const diff = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / DAY);
const dow = d => new Date(d).getUTCDay();
const today = () => { const d = new Date(); return iso(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); };
const fmtD = (d, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(d).toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' });
const short = d => fmtD(d, { weekday: 'short' }), dm = d => fmtD(d, { day: 'numeric', month: 'short' });
const prepOf = d => add(d, -(dow(d) || 7));                 // the Sunday that food for this date was made
const nextPrep = d => { const s = add(d, (7 - dow(d)) % 7); return s < FIRST ? FIRST : s > LAST ? LAST : s; };

/* ── state ── */
const S = { me: null, home: null, ha: false, lib: null, by: {}, plan: {}, events: [], view: 'today', date: today(), month: today().slice(0, 7), week: nextPrep(today()), log: {}, shop: { ticks: {}, extras: [] }, filter: 'B', q: '', hide: false };
const keep = { get(k, d) { try { return localStorage.getItem(k) || d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
S.ahead = keep.get('ahead', 'all'); S.cal = keep.get('cal', innerWidth < 900 ? 'week' : 'month'); S.hide = keep.get('hide', '') === '1';
S.open = new Set(); S.cook = {}; S.scope = 'all';
const seg = (act, cur, opts, label) => `<div class="seg" role="group" aria-label="${label}">${opts.map(([k, n]) => `<button type="button" data-act="${act}" data-v="${k}" aria-pressed="${cur === k}">${n}</button>`).join('')}</div>`;
if (S.month < '2027-01') { S.month = '2027-01'; }
const MEALS = { B: 'Breakfast', L: 'Lunch', D: 'Dinner', W: 'Infused water' };

async function api(method, path, body) {
  let r;
  try { r = await fetch('api/' + path, { method, headers: { 'X-Planner': '1', ...(body && { 'Content-Type': 'application/json' }) }, body: body && JSON.stringify(body) }); }
  catch { throw Error('No connection. Check your internet and try again.'); }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && S.me) { S.me = null; auth(false); }
  if (!r.ok) throw Error(j.error || 'Something went wrong');
  return j;
}
let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }

/* ── recipes and quantities ── */
const helping = id => S.home.helpings[id] || 1;
const portions = id => S.home.people * helping(id);
const CUP = { c: 1, T: 1 / 16, t: 1 / 48 };
const FR = [[0, ''], [.125, '⅛'], [.25, '¼'], [.333, '⅓'], [.5, '½'], [.667, '⅔'], [.75, '¾'], [1, '']];
function frac(n) {
  let w = Math.floor(n), f = n - w, best = FR[0];
  for (const x of FR) if (Math.abs(x[0] - f) < Math.abs(best[0] - f)) best = x;
  if (best[0] === 1) w++;
  if (!w && !best[1]) return '⅛';
  return (w || '') + best[1];
}
const num = n => String(Math.round(n * 100) / 100);
function weigh(v, base) {
  const [s, b] = base === 'g' ? ['g', 'kg'] : ['ml', 'L'];
  if (v >= 1000) return num(Math.ceil(v / 50) * .05) + ' ' + b;
  return (v < 20 ? Math.max(1, Math.ceil(v - .05)) : Math.ceil((v - .05) / 5) * 5) + ' ' + s;
}
const exact = (v, u) => v >= 1000 ? num(v / 1000) + (u === 'g' ? ' kg' : ' L') : (v < 10 ? num(Math.max(.1, Math.round(v * 10) / 10)) : v < 20 ? Math.round(v) : Math.round(v / 5) * 5) + ' ' + u;
const SPOONS = { 5: '1 tsp', 15: '1 tbsp', 30: '2 tbsp', 45: '3 tbsp', 60: '¼ cup', 80: '⅓ cup' };
const inWords = t => t.replace(/\b(\d+) ml\b/g, (m, n) => SPOONS[n] ? `${m} (${SPOONS[n]})` : m).replace(/\((\d+ ml) \(([^)]*)\)\)/g, '($1, $2)');
function ingQty(i, f) {
  if (i.qty === null) return i.opt ? 'optional' : 'to taste';
  const it = S.lib.items[i.item], q = i.qty * f;
  if (CUP[i.unit]) {                                          // stored as spoons and cups; shown in metric with those in brackets
    const c = q * CUP[i.unit], ml = c * 240;
    const spoon = c >= .245 ? frac(c) + (c > 1.05 ? ' cups' : ' cup') : c >= .06 ? frac(c * 16) + ' tbsp' : c * 48 < .1 ? 'a pinch' : frac(c * 48) + ' tsp';
    const side = ` <span class="mute small nb">(${spoon})</span>`;
    if (c < .06 || /^(lemon|lime)$/.test(i.item)) return exact(ml, 'ml') + side;
    if (it.base !== 'ea') return exact(i.base * f, it.base) + side;
    if (/tin\)/.test(it.name)) return exact(c * 165, 'g') + side;
    return 'about ' + frac(i.base * f) + side;
  }
  if (i.unit === 'ea') return frac(q) + (/tin\)/.test(it.name) ? ' tin' : '');
  return exact(q, i.unit);
}
function one(name) {                                          // Onions -> Onion, for amounts of one or less
  if (/tin\)|beans/.test(name)) return name;
  const [a, ...b] = name.split(' ('), s = a.replace(/leaves$/, 'leaf').replace(/(ato|sh)es$/, '$1').replace(/([^s])s$/, '$1');
  return [s, ...b].join(' (');
}
function storage(r, date) {
  const n = diff(date, prepOf(date));
  if (r.shelf) return 'cupboard';
  if (r.meals.includes('W') || r.keep <= 1) return 'fresh';
  return n <= r.keep ? 'fridge' : r.frz ? 'freezer' : 'fresh';
}
const STORE = { fridge: 'Fridge', freezer: 'Freezer', cupboard: 'Cupboard', fresh: 'Make fresh' };
const slot = (d, m) => S.by[S.plan[d]?.[m]];
const mins = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + m % 60 : ''}` : m + ' min';

function batches(week) {
  const out = new Map();
  for (let i = 1; i <= 7; i++) for (const m of 'BLDW') {
    const d = add(week, i), r = slot(d, m); if (!r) continue;
    const b = out.get(r.id) || { r, meals: new Set(), days: [], portions: 0 };
    b.meals.add(m); b.days.push(d); b.portions += portions(r.id); out.set(r.id, b);
  }
  return [...out.values()];
}
function shopping(week) {
  const m = new Map();
  for (const { r, portions: p } of batches(week)) for (const i of r.ing) {
    const it = S.lib.items[i.item], key = i.item + (i.opt ? '~' : ''), e = m.get(key) || { key, it, opt: i.opt, qty: 0, for: new Set() };
    e.qty += (i.base || 0) * p / r.serves; e.for.add(r.name); m.set(key, e);
  }
  for (const [k, e] of m) if (e.opt && m.get(k.slice(0, -1))?.it.staple) m.delete(k);
  return [...m.values()].map(e => { if (e.it.base === 'ea') e.qty = Math.ceil(e.qty - .05); return e; });
}
const buyQty = e => !e.qty ? '' : e.it.base === 'ea' ? String(e.qty) : weigh(e.qty, e.it.base);
const got = e => e.key in S.shop.ticks && e.qty <= S.shop.ticks[e.key] * 1.02 + .01;
const essentials = list => list.filter(e => !e.opt && !e.it.staple);

/* ── events ── */
const occurs = (e, d) => {
  if (d < e.date) return false; if (d === e.date) return true;
  if (e.repeat === 'weekly') return diff(d, e.date) % 7 === 0;
  const last = new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7), 0)).getUTCDate(), day = Math.min(+e.date.slice(8), last);
  if (e.repeat === 'monthly') return +d.slice(8) === day;
  return e.repeat === 'yearly' && d.slice(5, 7) === e.date.slice(5, 7) && +d.slice(8) === day;
};
const eventsOn = d => S.events.filter(e => occurs(e, d)).sort((a, b) => (a.time || '').localeCompare(b.time || ''));

/* ── loading ── */
const loadPlan = async () => { const p = {}; for (const r of await api('GET', 'plan?from=2026-12-01&to=2028-12-31')) (p[r.date] ??= {})[r.meal] = r.recipe; S.plan = p; };
const loadEvents = async () => { S.events = await api('GET', 'events'); };
const loadLog = async (from, to) => { const l = {}; for (const r of await api('GET', `log?from=${from}&to=${to}`)) (l[r.date] ??= {})[r.key] = r.value; for (let d = from; d <= to; d = add(d, 1)) S.log[d] = l[d] || {}; };
const loadShop = async w => { const s = await api('GET', 'shop?week=' + w); S.shop = { week: w, ticks: Object.fromEntries(s.ticks.map(t => [t.item, t.qty])), extras: s.extras }; };
const log = (d = S.date) => S.log[d] || {};

/* ── shared pieces ── */
const ICONS = { today: '<path d="M3 11 12 4l9 7v9H3z"/>', calendar: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', prep: '<path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 10h20M9 6V4M15 6V4"/>', shop: '<path d="M3 4h3l2 11h10l2-8H7"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>', recipes: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM9 9h6M9 13h6"/>', track: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>' };
const TITLES = { today: 'Today', calendar: 'Calendar', prep: 'Prep', shop: 'Shop', recipes: 'Recipes', track: 'Track' };
const head = (title, sub, left = '', right = '') => `<div class="head">${left}<div><h1>${title}</h1>${sub ? `<div class="mute small">${sub}</div>` : ''}</div>${right}<a class="avatar noprint" href="#me" aria-label="Settings">${esc(S.me.name[0].toUpperCase())}</a></div>`;
const arrows = (act, prev, next) => `<button class="icon noprint" data-act="${act}" data-v="${prev}" aria-label="Previous">‹</button><button class="icon noprint" data-act="${act}" data-v="${next}" aria-label="Next">›</button>`;
function mealRow(d, m, ticks) {
  const r = slot(d, m); if (!r) return m === 'W' ? '' : `<div class="row"><span class="t"><span class="lab">${MEALS[m]}</span><b class="mute">Nothing planned</b></span><button class="link" data-act="swap" data-d="${d}" data-m="${m}">Add</button></div>`;
  const st = storage(r, d), ate = log(d)['ate:' + m], h = helping(r.id);
  return `<div class="row ${ticks && ate ? 'done' : ''}">${ticks && m !== 'W' ? `<input type="checkbox" data-act="ate" data-m="${m}" ${ate ? 'checked' : ''} aria-label="${MEALS[m]} eaten">` : ''}
    <button class="t" data-act="recipe" data-id="${r.id}" data-w="${prepOf(d)}"><span class="lab">${MEALS[m]}</span><b>${esc(r.name)}</b><span class="mute small">${r.kcal * h} kcal each</span></button>
    <span class="tag ${st}">${STORE[st]}</span><button class="link" data-act="swap" data-d="${d}" data-m="${m}" aria-label="Swap ${MEALS[m]}">Swap</button></div>`;
}
const eventRow = e => `<div class="row"><button class="t" data-act="event" data-id="${e.id}"><b>${e.time ? esc(e.time) + ' ' : ''}${esc(e.title)}</b><span class="mute small">${[e.shared ? 'Shared' : 'Only you', e.repeat && 'repeats ' + e.repeat, esc(e.note)].filter(Boolean).join(', ')}</span></button></div>`;

/* ── views ── */
const V = {};
V.today = {
  load: async () => { const w = nextPrep(S.date); await Promise.all([loadLog(add(S.date, -6), add(S.date, 1)), loadShop(w)]); },
  html() {
    const d = S.date, l = log(), goal = S.me.settings.goal || 2000, w = l.water || 0, tmr = add(d, 1), now = d === today();
    const ms = ['B', 'L', 'D'].map(m => [m, slot(d, m)]).filter(x => x[1]);
    const kcal = ms.reduce((s, [, r]) => s + r.kcal * helping(r.id), 0);
    const thaw = [...new Set(['B', 'L', 'D'].map(m => slot(tmr, m)).filter(r => r && storage(r, tmr) === 'freezer').map(r => r.name))];
    const wk = nextPrep(d), list = essentials(shopping(wk)), left = list.filter(e => !got(e)).length + S.shop.extras.filter(x => !x.done).length;
    const soon = []; for (let i = 1; i <= 7; i++) for (const e of eventsOn(add(d, i))) soon.push([add(d, i), e]);
    const habits = S.me.settings.habits || [];
    return head(now ? 'Today' : fmtD(d, { weekday: 'long' }), fmtD(d, { day: 'numeric', month: 'long', year: 'numeric' }), '', (now ? '' : '<button class="link noprint" data-act="day" data-v="today">Today</button>') + arrows('day', add(d, -1), tmr)) + `
    <div class="grid two"><div class="col">
      ${dow(d) === 0 && d >= FIRST && d <= LAST ? `<div class="notice"><p><b>Prep day.</b> ${batches(d).filter(b => !b.meals.has('W')).length} dishes for the week ahead.</p><a href="#prep">Start prep</a></div>` : ''}
      ${thaw.length ? `<div class="notice ice"><p><b>Tonight, freezer to fridge:</b> ${esc(thaw.join(', '))}</p></div>` : ''}
      <section class="card"><header><h2>Meals</h2><span class="mute small">${kcal ? kcal + ' kcal each' : ''}</span></header>
        ${ms.length || d >= '2027-01-04' ? ['B', 'L', 'D', 'W'].map(m => mealRow(d, m, true)).join('') : `<p class="empty">Meals start on Monday 4 January, after your first prep on Sunday 3 January.</p>`}</section>
      <section class="card"><header><h2>Water</h2><span class="mute small">Goal ${goal / 1000} L, buttons in ml</span></header>
        <div class="water"><strong>${num(w / 1000)} L</strong><span class="mute">${w >= goal ? 'Goal reached' : num((goal - w) / 1000) + ' L to go'}</span></div>
        <div class="bar" role="progressbar" aria-label="Water" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${w}"><i style="width:${Math.min(100, w / goal * 100)}%"></i></div>
        <div class="btns">${[250, 500, 750].map(x => `<button data-act="water" data-v="${x}" aria-label="Add ${x} ml">+${x}</button>`).join('')}<button data-act="water" data-v="-250" aria-label="Remove 250 ml" ${w ? '' : 'disabled'}>−250</button></div></section>
    </div><div class="col">
      <section class="card"><header><h2>Shopping for ${dm(wk)}</h2><a href="#shop">Open list</a></header>
        <p>${left ? `<b>${left}</b> ${left === 1 ? 'thing' : 'things'} still to buy for Sunday’s prep.` : 'Everything is bought.'}</p>
        ${left ? `<p class="mute small">${esc(list.filter(e => !got(e)).slice(0, 6).map(e => e.it.name).join(', '))}${left > 6 ? ' and more' : ''}</p>` : ''}</section>
      <section class="card"><header><h2>Coming up</h2><button class="link" data-act="event" data-d="${d}">Add event</button></header>
        ${eventsOn(d).map(eventRow).join('')}${soon.slice(0, 6).map(([x, e]) => eventRow({ ...e, time: `${short(x)} ${dm(x)}${e.time ? ' ' + e.time : ''}:` })).join('') || (eventsOn(d).length ? '' : '<p class="empty">Nothing in the next 7 days.</p>')}</section>
      <section class="card"><header><h2>Habits</h2><a href="#me">Edit</a></header>
        ${habits.map(h => `<label class="row ${l['habit:' + h.id] ? 'done' : ''}"><input type="checkbox" data-act="habit" data-id="${h.id}" ${l['habit:' + h.id] ? 'checked' : ''}><span class="t"><b>${esc(h.name)}</b></span></label>`).join('') || '<p class="empty">Add things to tick off each day, like vitamins or a walk.</p>'}</section>
      <section class="card"><header><h2>How are you doing?</h2><a href="#track">Trends</a></header>
        <div class="trio">${[['weight', 'Weight (kg)', .1], ['steps', 'Steps', 1], ['sleep', 'Sleep (h)', .1]].map(([k, n, s]) => `<label class="f">${n}<input type="number" inputmode="decimal" min="0" step="${s}" data-act="metric" data-k="${k}" value="${l[k] ?? ''}"></label>`).join('')}</div>
        <label class="f">Note<textarea rows="2" maxlength="2000" data-act="note">${esc(l.note)}</textarea></label></section>
    </div></div>`;
  },
};

const calSeg = () => seg('calmode', S.cal, [['week', 'Week'], ['month', 'Month']], 'Calendar view');
function weekView() {
  const mon = add(prepOf(S.date), 1), days = Array.from({ length: 7 }, (_, i) => add(mon, i)), any = days.some(d => S.plan[d]);
  return head(`${dm(mon)} – ${dm(days[6])}`, 'Tap a day to open it', '', arrows('pick', add(S.date, -7), add(S.date, 7))) + calSeg() + (any || mon >= '2027-01-04' ? '' : `<div class="notice" style="margin-bottom:14px"><p>Meals start on Monday 4 January.</p><button data-act="pick" data-v="2027-01-04">Go there</button></div>`) + `<div class="week">${days.map(d => {
    const prep = dow(d) === 0 && d >= FIRST && d <= LAST, prev = add(d, -1);
    return `<button class="wd ${d === today() ? 'now' : ''}" data-act="goto" data-v="${d}"><span class="wn"><b>${short(d)}</b><span>${+d.slice(8)}</span></span><span class="wm">${prep ? '<span class="tag fresh">Prep day</span>' : ''}${eventsOn(d).map(e => `<span class="ev">${e.time ? esc(e.time) + ' ' : ''}${esc(e.title)}</span>`).join('')}${['B', 'L', 'D'].map(m => { const r = slot(d, m); return r ? `<span class="${d !== mon && S.plan[prev]?.[m] === r.id ? 'same' : ''}"><i>${MEALS[m]}</i>${esc(r.name)}</span>` : ''; }).join('')}</span></button>`;
  }).join('')}</div>`;
}
V.calendar = {
  html() {
    if (S.cal === 'week') return weekView();
    const first = S.month + '-01', start = add(first, -((dow(first) + 6) % 7)), end = iso(Date.UTC(+S.month.slice(0, 4), +S.month.slice(5), 0)), cells = Math.ceil((diff(end, start) + 1) / 7) * 7;
    const mv = n => iso(Date.UTC(+S.month.slice(0, 4), +S.month.slice(5) - 1 + n, 1)).slice(0, 7), sel = S.date;
    let c = ''; for (let i = 0; i < 7; i++) c += `<div class="dow">${short(add('2027-01-04', i))}</div>`;
    for (let i = 0; i < cells; i++) {
      const d = add(start, i), ev = eventsOn(d), prep = dow(d) === 0 && d >= FIRST && d <= LAST, din = slot(d, 'D');
      c += `<button class="day ${d.slice(0, 7) !== S.month ? 'out' : ''} ${prep ? 'prep' : ''} ${d === today() ? 'today' : ''}" data-act="pick" data-v="${d}" aria-pressed="${d === sel}" aria-label="${fmtD(d)}${prep ? ', prep day' : ''}${ev.length ? `, ${ev.length} event${ev.length > 1 ? 's' : ''}` : ''}"><span class="n">${+d.slice(8)}</span>${ev.length ? '<span class="dot"></span>' : ''}${ev.slice(0, 2).map(e => `<span class="x ev">${esc(e.title)}</span>`).join('')}${din ? `<span class="x">${esc(din.name)}</span>` : ''}</button>`;
    }
    return head(fmtD(first, { month: 'long', year: 'numeric' }), 'Yellow Sundays are prep days', '', arrows('month', mv(-1), mv(1))) + calSeg() + `<div class="grid two"><div class="cal">${c}</div>
      <section class="card"><header><h2>${fmtD(sel)}</h2><button class="link" data-act="event" data-d="${sel}">Add event</button></header>
      ${eventsOn(sel).map(eventRow).join('')}${['B', 'L', 'D', 'W'].map(m => mealRow(sel, m)).join('')}
      <div class="btns" style="margin-top:12px"><button data-act="goto" data-v="${sel}">Open this day</button>${dow(sel) === 0 && sel >= FIRST && sel <= LAST ? `<button class="pri" data-act="gotoprep" data-v="${sel}">Open prep</button>` : ''}</div></section></div>`;
  },
};

const weekHead = (t, extra = '') => head(t, `Cook ${dm(S.week)}, eat ${dm(add(S.week, 1))} to ${dm(add(S.week, 7))}`, '', extra + arrows('week', add(S.week, -7), add(S.week, 7)));
V.prep = {
  load: () => loadShop(S.week),
  html() {
    const bs = batches(S.week), cook = bs.filter(b => !b.meals.has('W') && b.r.keep > 1 && b.days.some(d => storage(b.r, d) !== 'fresh')), quick = bs.filter(b => !cook.includes(b) && !b.meals.has('W')), water = bs.filter(b => b.meals.has('W'));
    cook.sort((a, b) => b.r.cook - a.r.cook);
    const row = b => {
      const by = {}; for (const d of [...new Set(b.days)].sort()) (by[storage(b.r, d)] ??= []).push(short(d));
      const k = 'prep:' + b.r.id, done = k in S.shop.ticks;
      return `<div class="row ${done ? 'done' : ''}"><input type="checkbox" data-act="tick" data-k="${k}" data-q="1" ${done ? 'checked' : ''} aria-label="${esc(b.r.name)} done"><button class="t" data-act="recipe" data-id="${b.r.id}" data-p="${b.portions}" data-w="${S.week}"><span class="lab">${[...b.meals].map(m => MEALS[m]).join(' and ')}, ${num(b.portions)} servings</span><b>${esc(b.r.name)}</b>
        <span class="small mute">${Object.entries(by).map(([s, ds]) => `${STORE[s]}: ${ds.join(', ')}`).join(' · ')}</span>${b.r.frz && by.freezer ? `<span class="small mute" style="display:block">${esc(b.r.frz)}</span>` : ''}${b.r.prepAhead ? `<span class="small mute" style="display:block">${esc(b.r.prepAhead)}</span>` : ''}</button><span class="mute small" style="white-space:nowrap">${mins(b.r.prep + b.r.cook)}</span></div>`;
    };
    const hands = cook.reduce((s, b) => s + b.r.prep, 0);
    const did = cook.filter(b => 'prep:' + b.r.id in S.shop.ticks).length;
    return weekHead('Sunday prep') + (cook.length ? `<div class="prog"><span><b>${did} of ${cook.length}</b> dishes cooked</span><div class="bar green"><i style="width:${did / cook.length * 100}%"></i></div></div>` : '') + (bs.length ? `<div class="grid two"><div class="col">
      <section class="card"><header><h2>Cook on Sunday</h2><span class="mute small">about ${mins(hands)} of chopping and mixing</span></header><p class="mute small">Longest cooking time first, so the oven and slow cooker work while you do the rest. Tap a dish for the whole batch.</p>${cook.map(row).join('') || '<p class="empty">Nothing to cook ahead.</p>'}</section></div><div class="col">
      ${quick.length ? `<section class="card"><header><h2>Put together on the day</h2></header>${quick.map(row).join('')}</section>` : ''}
      ${water.length ? `<section class="card"><header><h2>Infused water</h2></header><p class="mute small">One 2-litre jug, best within 2 days.</p>${water.map(row).join('')}</section>` : ''}
      <section class="card noprint"><header><h2>Change this week</h2></header><div class="btns l"><button data-act="menu" data-v="pdf">Use our PDF menu</button><button data-act="menu" data-v="reset">Restore original plan</button></div><p class="mute small">To change a single meal, tap Swap on that day in the calendar.</p></section>
      </div></div>` : '<section class="card"><p class="empty">No meals planned for this week. Prep Sundays run from 3 January to 26 December 2027.</p></section>');
  },
};

V.shop = {
  load: () => loadShop(S.week), poll: true,
  html() {
    const list = shopping(S.week), need = essentials(list), open = need.filter(e => !got(e)).length + S.shop.extras.filter(x => !x.done).length;
    const row = e => {
      const g = got(e), more = !g && e.key in S.shop.ticks; if (g && S.hide) return '';
      return `<label class="row ${g ? 'done' : ''}"><input type="checkbox" data-act="tick" data-k="${e.key}" data-q="${e.qty}" ${g ? 'checked' : ''}><span class="t"><b>${esc(e.it.base === 'ea' && e.qty === 1 ? one(e.it.name) : e.it.name)}</b><span class="mute small clip">${more ? 'Amount went up since you ticked it. ' : ''}${esc([...e.for].join(', '))}</span></span><b style="white-space:nowrap">${buyQty(e)}</b></label>`;
    };
    const fold = (id, t, rows, note) => rows.length ? `<details class="card" data-fold="${id}" ${S.open.has(id) ? 'open' : ''}><summary><h2>${t}</h2><span class="mute small">${rows.filter(got).length} of ${rows.length} ticked</span></summary><p class="mute small">${note}</p>${rows.map(row).join('')}</details>` : '';
    const total = need.length + S.shop.extras.length, sec = (t, rows, note = '') => rows.length && !(S.hide && rows.every(got)) ? `<section class="card"><header><h2>${t}</h2></header>${note ? `<p class="mute small">${note}</p>` : ''}${rows.map(row).join('')}</section>` : '';
    const byName = (a, b) => a.it.name.localeCompare(b.it.name);
    const cards = S.lib.aisles.map(a => sec(esc(a), need.filter(e => e.it.aisle === a).sort(byName))).filter(Boolean), half = Math.ceil(cards.length / 2);
    return weekHead('Shopping') + `<div class="prog stick"><span><b>${open} left</b> of ${total}</span><div class="bar green"><i style="width:${total ? (total - open) / total * 100 : 0}%"></i></div></div><div class="btns noprint" style="margin-bottom:14px"><button data-act="hide" aria-pressed="${S.hide}">${S.hide ? 'Show ticked' : 'Hide ticked'}</button><button data-act="share">Share list</button></div>
      <div class="grid two"><div class="col">
      <section class="card"><header><h2>Your extras</h2></header><form data-act="extra" class="btns"><input name="text" maxlength="100" placeholder="Dishwasher tablets, coffee…" aria-label="Extra item" style="flex:1;width:auto" required><button class="pri" style="flex:none">Add</button></form>
        ${S.shop.extras.filter(x => !(S.hide && x.done)).map(x => `<div class="row ${x.done ? 'done' : ''}"><input type="checkbox" data-act="exdone" data-id="${x.id}" ${x.done ? 'checked' : ''} aria-label="${esc(x.text)}"><span class="t"><b>${esc(x.text)}</b></span><button class="link" data-act="exdel" data-id="${x.id}">Remove</button></div>`).join('')}</section>
      ${cards.slice(0, half).join('')}</div><div class="col">${cards.slice(half).join('')}
      ${fold('cupboard', 'Check the cupboard', list.filter(e => !e.opt && e.it.staple).sort(byName), 'Basics you probably have. Amounts are what this week uses.')}
      ${fold('optional', 'Optional extras', list.filter(e => e.opt).sort(byName), 'Toppings and add-ins the recipes work without.')}</div></div>`;
  },
};

const family = r => r.group ? S.lib.recipes.filter(x => x.group?.id === r.group.id) : [r];
const recipeList = (m, q) => S.lib.recipes.filter(r => (m === 'A' || r.meals.includes(m)) && (m === 'W' || S.ahead === 'all' || r.ahead === (S.ahead === 'yes')) && (!q || (r.name + ' ' + (r.group?.name || '') + ' ' + r.ing.map(i => S.lib.items[i.item].name).join(' ')).toLowerCase().includes(q.toLowerCase())));
const aheadTag = r => r.meals.includes('W') ? '' : r.ahead ? '<span class="tag fridge">Meal prep</span>' : '<span class="tag fresh">Make on the day</span>';
const aheadBar = m => m === 'W' ? '' : seg('ahead', S.ahead, [['all', 'All'], ['yes', 'Meal prep'], ['no', 'On the day']], 'Meal prep filter');
function recipeCards(m, q, act, extra = '') {               // one card per recipe; variants share a card
  const seen = new Set();
  return recipeList(m, q).filter(r => !r.group || !seen.has(r.group.id) && seen.add(r.group.id)).map(r => {
    const f = family(r), many = f.length > 1, k = f.map(x => x.kcal), lo = Math.min(...k), hi = Math.max(...k);
    return `<button class="rc" data-act="${many && act === 'setmeal' ? 'variants' : act}" data-id="${r.id}" ${extra}><span>${esc(many ? r.group.name : r.name)}${many ? `<span class="mute small" style="display:block;font-weight:400">${f.length} variants: ${esc(f.map(x => x.variant).join(', '))}</span>` : ''}</span><span class="mute small">${aheadTag(r)} ${lo === hi ? lo : lo + '–' + hi} kcal, ${mins(r.prep + r.cook)}${r.frz ? ', freezes' : ''}</span></button>`;
  }).join('') || '<p class="empty">No recipes match. Try another filter or an ingredient, like chicken.</p>';
}
V.recipes = {
  html: () => head('Recipes', `${S.lib.recipes.length} recipes`) + `<input type="search" data-act="search" value="${esc(S.q)}" placeholder="Search by name or ingredient" aria-label="Search recipes">
    <div class="chips">${[['B', 'Breakfast'], ['L', 'Lunch'], ['D', 'Dinner'], ['W', 'Infused water'], ['A', 'All']].map(([k, n]) => `<button data-act="filter" data-v="${k}" aria-pressed="${S.filter === k}">${n}</button>`).join('')}</div>${aheadBar(S.filter)}<div class="recipes" id="rl">${recipeCards(S.filter, S.q, 'recipe')}</div>`,
};

/* ── charts: one measure each, one colour each ── */
function chart(kind, pts, { unit, color, goal, dp = 0 }) {
  const W = 380, H = 170, L = 38, B = 22, T = 10, vals = pts.filter(p => p.v != null).map(p => p.v);
  if (!vals.length) return '<p class="empty">Nothing recorded yet.</p>';
  let lo = 0, hi = Math.max(...vals, goal || 0); if (kind === 'line') { lo = Math.min(...vals); const pad = Math.max(1, (hi - lo) * .15); lo = Math.floor(lo - pad); hi = Math.ceil(hi + pad); if ((hi - lo) % 2) hi++; }
  else { const m = 10 ** Math.floor(Math.log10(hi || 1)); hi = [1, 2, 3, 4, 5, 6, 8, 10].find(k => k * m >= hi) * m; }
  const y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo || 1)), step = (W - L) / pts.length, x = i => L + step * (i + .5), lab = v => v.toLocaleString('en-GB', { maximumFractionDigits: dp });
  let s = ''; for (const v of [lo, (lo + hi) / 2, hi]) s += `<line class="g" x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v >= 10000 ? num(v / 1000) + 'k' : lab(v)}</text>`;
  const every = Math.ceil(pts.length / 5); pts.forEach((p, i) => { if ((pts.length - 1 - i) % every === 0) s += `<text x="${x(i)}" y="${H - 5}" text-anchor="${i === pts.length - 1 && every > 1 ? 'end' : 'middle'}">${dm(p.d)}</text>`; });
  if (goal) s += `<line class="goal" x1="${L}" x2="${W}" y1="${y(goal)}" y2="${y(goal)}"/>`;
  if (kind === 'bar') pts.forEach((p, i) => { if (p.v) { const w = Math.min(22, step - 2), h = H - B - y(p.v), r = Math.min(4, h); s += `<path fill="${color}" d="M${x(i) - w / 2} ${H - B}v${-(h - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z"/>`; } });
  else { const on = pts.map((p, i) => [p, i]).filter(([p]) => p.v != null); s += `<polyline fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" points="${on.map(([p, i]) => x(i) + ',' + y(p.v)).join(' ')}"/>` + on.map(([p, i]) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="4" fill="${color}" stroke="var(--card)" stroke-width="2"/>`).join(''); }
  pts.forEach((p, i) => { if (p.v != null) s += `<rect class="hit" x="${x(i) - Math.max(step, 14) / 2}" y="0" width="${Math.max(step, 14)}" height="${H - B}" data-tip="${dm(p.d)}: ${lab(p.v)} ${unit}"/>`; });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Chart. The same numbers are in the table below.">${s}</svg><details><summary>Show as table</summary><table><tr><th>Date</th><th>${unit}</th></tr>${pts.filter(p => p.v != null).reverse().map(p => `<tr><td>${dm(p.d)}</td><td>${lab(p.v)}</td></tr>`).join('')}</table></details>`;
}
V.track = {
  load: () => loadLog(add(today(), -89), today()),
  html() {
    const t = today(), series = (n, k, f = v => v) => Array.from({ length: n }, (_, i) => { const d = add(t, i - n + 1), v = log(d)[k]; return { d, v: v == null ? null : f(v) }; });
    const goal = (S.me.settings.goal || 2000) / 1000, w = series(14, 'water', v => v / 1000), hit = w.filter(p => p.v >= goal).length;
    const wt = series(90, 'weight').filter(p => p.v != null), ch = wt.length > 1 ? wt.at(-1).v - wt[0].v : null;
    const card = (h, sub, c) => `<section class="card"><header><h2>${h}</h2><span class="mute small">${sub}</span></header>${c}</section>`;
    return head('Track', 'Only you can see this') + `<div class="grid two"><div class="col">
      ${card('Water, last 14 days', `Goal met on ${hit} ${hit === 1 ? 'day' : 'days'}`, chart('bar', w, { unit: 'litres', color: 'var(--water)', goal, dp: 2 }))}
      ${card('Weight, last 90 days', ch === null ? '' : `${ch > 0 ? '+' : ch < 0 ? '−' : ''}${num(Math.abs(ch))} kg`, chart('line', series(90, 'weight'), { unit: 'kg', color: 'var(--green)', dp: 1 }))}</div><div class="col">
      ${card('Steps, last 14 days', '', chart('bar', series(14, 'steps'), { unit: 'steps', color: 'var(--green)' }))}
      ${card('Sleep, last 14 days', '', chart('bar', series(14, 'sleep'), { unit: 'hours', color: 'var(--water)', dp: 1 }))}</div></div>`;
  },
};

V.me = {
  load: async () => { S.users = S.me.admin ? await api('GET', 'users') : []; },
  html() {
    const s = S.me.settings, h = s.health || {};
    return head('Settings', `Signed in as ${esc(S.me.username)}`) + `<div class="grid two"><div class="col">
      <form class="card" data-act="profile"><h2>You</h2><label class="f">Name<input name="name" value="${esc(S.me.name)}" maxlength="40" required></label>
        <label class="f">Daily water goal (ml)<input name="goal" type="number" min="250" max="10000" step="50" value="${s.goal || 2000}" required></label>
        <label class="f">Daily habits, one per line<textarea name="habits" rows="4" placeholder="Vitamins&#10;30 minute walk">${esc((s.habits || []).map(x => x.name).join('\n'))}</textarea></label><button class="pri">Save</button></form>
      <form class="card" data-act="people"><h2>Household</h2><label class="f">Servings per meal<input name="people" type="number" min="1" max="12" value="${S.home.people}" required></label><p class="mute small">Changes every recipe, batch and shopping list for everyone.</p><button class="pri">Save</button></form></div><div class="col">
      <section class="card"><h2>Samsung Health</h2>${S.ha ? `<p class="mute small">Steps, weight, sleep and heart rate come from your phone through Health Connect and the Home Assistant app. They refresh every 15 minutes.</p><form data-act="health" id="health">${[['steps', 'Steps'], ['weight', 'Weight'], ['sleep', 'Sleep'], ['hr', 'Heart rate']].map(([k, n]) => `<label class="f">${n}<select name="${k}"><option value="">Not linked</option>${h[k] ? `<option selected value="${esc(h[k])}">${esc(h[k])}</option>` : ''}</select></label>`).join('')}<div class="btns l"><button type="button" data-act="sensors">Find my sensors</button><button class="pri">Save and sync</button></div></form>` : '<p class="mute">Not connected to Home Assistant. The README explains how to link it. Until then you can type the numbers in on the Today page.</p>'}</section>
      ${S.me.admin ? `<section class="card"><h2>People</h2>${S.users.map(u => `<div class="row"><span class="t"><b>${esc(u.name)}</b><span class="mute small">${esc(u.username)}</span></span>${u.id === S.me.id ? '<span class="tag">You</span>' : `<button class="link" data-act="resetpw" data-id="${u.id}" data-n="${esc(u.name)}">Reset password</button>`}</div>`).join('')}
        <form data-act="adduser"><h3>Add someone</h3><label class="f">Name<input name="name" maxlength="40" required></label><label class="f">Username<input name="username" autocapitalize="none" pattern="[A-Za-z0-9_.\\-]{2,30}" autocomplete="off" required></label><label class="f">First password (10 characters or more)<input name="password" type="password" minlength="10" autocomplete="new-password" required></label><button class="pri">Add person</button></form></section>` : ''}
      <form class="card" data-act="password"><h2>Change password</h2><label class="f">Current password<input name="old" type="password" autocomplete="current-password" required></label><label class="f">New password (10 characters or more)<input name="password" type="password" minlength="10" autocomplete="new-password" required></label><button>Change password</button></form>
      <button class="danger" data-act="logout">Sign out</button><p class="mute small">Planner version ${esc(S.version)}</p></div></div>`;
  },
};

/* ── dialogs ── */
function openDlg(title, body, sub = '') {
  dlg.innerHTML = `<div class="dh"><div><h2>${title}</h2>${sub ? `<div class="mute small">${sub}</div>` : ''}</div><button class="icon" data-act="close" aria-label="Close">×</button></div><div class="db">${body}</div>`;
  if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
}
function showRecipe(id, p = portions(id)) {
  const r = S.by[id], f = p / r.serves, W = r.meals.includes('W'); let g = null, ing = '', n = 0; const done = S.cook[id] ??= new Set(), box = (k, label) => `<input type="checkbox" data-act="cook" data-id="${id}" data-k="${k}" ${done.has(k) ? 'checked' : ''} aria-label="${esc(label)}">`;
  for (const i of r.ing) {
    if (i.group !== g) { ing += `${g !== null ? '</ul>' : ''}${i.group ? `<h3>${esc(i.group)}</h3>` : ''}<ul class="ing">`; g = i.group; }
    const nm = S.lib.items[i.item].name; n++; ing += `<li><label>${box('i' + n, nm + ' ready')}<span class="q">${ingQty(i, f)}</span><span>${esc(S.lib.items[i.item].base === 'ea' && i.base * f <= 1 ? one(nm) : nm)}${i.note ? `<span class="mute">, ${esc(i.note)}</span>` : ''}${i.opt && i.qty !== null ? ' <span class="tag">optional</span>' : ''}</span></label></li>`;
  }
  const meal = ['L', 'D', 'B', 'W'].find(m => r.meals.includes(m));
  const fam = family(r), was = S.from && S.by[S.from.id], swapTo = was && was.id !== id && was.group && was.group.id === r.group?.id;
  const pick = fam.length < 2 ? '' : `<div class="chips" role="group" aria-label="Variant">${fam.map(x => `<button data-act="variant" data-id="${x.id}" data-p="${p}" aria-pressed="${x.id === id}">${esc(x.variant)}</button>`).join('')}</div>${swapTo ? `<button class="pri" data-act="usevariant" data-id="${id}" style="width:100%;margin-bottom:12px">Use this instead of ${esc(was.variant.toLowerCase())} for the week of ${dm(add(S.from.week, 1))}</button>` : ''}`;
  openDlg(esc(r.name), `${pick}<div class="btns l" style="justify-content:space-between;align-items:center"><div class="stepper"><button class="icon" data-act="scale" data-id="${id}" data-p="${Math.max(1, p - 1)}" aria-label="Fewer servings">−</button><b>${num(p)}</b><button class="icon" data-act="scale" data-id="${id}" data-p="${p + 1}" aria-label="More servings">+</button><span class="mute small">servings<br>1 = 1 ${esc(r.unit)}</span></div><span class="mute small">${r.kcal} kcal per serving<br>${mins(r.prep)} prep, ${mins(r.cook)} cook</span></div>
    <p class="mute small">${'wakeLock' in navigator ? 'Your screen stays on while this is open. ' : ''}Tick things off as you go. <button class="link small" data-act="uncook" data-id="${id}" data-p="${p}">Clear ticks</button></p><h3>Ingredients</h3>${ing}</ul><h3>Method</h3><ol class="steps">${r.steps.map((s, i) => `<li><label>${box('s' + i, `Step ${i + 1} done`)}<span>${esc(inWords(s))}</span></label></li>`).join('')}</ol>
    ${p !== r.serves ? `<p class="mute small">Times and tin sizes are for the original ${r.serves} servings. Check small batches early, and split big ones over more tins.</p>` : ''}
    ${r.tip ? `<p><b>Tip:</b> ${esc(inWords(r.tip))}</p>` : ''}${r.prepAhead ? `<p><b>Prep ahead:</b> ${esc(r.prepAhead)}</p>` : ''}${r.frz ? `<p><b>Freezing:</b> ${esc(r.frz)}</p>` : ''}
    ${W ? '' : `<label class="f">Helping per person, for both of you<select data-act="helping" data-id="${id}">${[1, 1.5, 2, 3].map(h => `<option value="${h}" ${helping(id) === h ? 'selected' : ''}>${h} × ${esc(r.unit)} (${Math.round(r.kcal * h)} kcal)${h === r.suggest ? ', suits this small serving' : ''}</option>`).join('')}</select></label>`}
    <form data-act="planit" data-id="${id}"><h3>Put it on a date</h3><div class="btns"><input type="date" name="date" value="${S.date < '2027-01-01' ? '2027-01-04' : S.date}" aria-label="Date" style="flex:1 1 150px;width:auto" required><select name="meal" aria-label="Meal" style="flex:1 1 120px;width:auto">${Object.entries(MEALS).filter(([k]) => W ? k === 'W' : k !== 'W').map(([k, n]) => `<option value="${k}" ${k === meal ? 'selected' : ''}>${n}</option>`).join('')}</select><button class="pri">Plan it</button></div></form>
    <p class="small">${r.src ? `Based on the <a href="${r.src}" target="_blank" rel="noopener noreferrer">original recipe</a>${r.src2 ? ` and its <a href="${r.src2}" target="_blank" rel="noopener noreferrer">pot roast</a>` : ''} at Lose Weight By Eating.` : 'Based on your Lose Weight By Eating PDF.'}</p>`, Object.entries(MEALS).filter(([k]) => r.meals.includes(k)).map(x => x[1]).join(' or ') + ' ' + aheadTag(r));
  awake(true);
}
const runDays = (d, m) => { const w = prepOf(d), id = S.plan[d]?.[m]; return id ? [1, 2, 3, 4, 5, 6, 7].map(n => add(w, n)).filter(x => S.plan[x]?.[m] === id) : [d]; };
let lock = null;
async function awake(on) {
  try { if (on && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); if (!dlg.open) awake(false); } else if (!on) await lock?.release(); } catch { /* not allowed, for example on low battery */ }
}
function swapDlg(d, m) {
  const days = runDays(d, m), r = slot(d, m);
  openDlg(r ? `Swap ${esc(r.name)}` : `Add ${MEALS[m].toLowerCase()}`, `${days.length > 1 ? `<p class="small"><b>Change which days?</b></p>${seg('scope', S.scope, [['all', `All ${days.length} (${days.map(short).join(', ')})`], ['one', `Only ${short(d)}`]], 'Days to change')}` : ''}
    <input type="search" data-act="swapsearch" data-d="${d}" data-m="${m}" placeholder="Search by name or ingredient" aria-label="Search">${aheadBar(m)}<div class="recipes" id="sl">${recipeCards(m, '', 'setmeal', `data-d="${d}" data-m="${m}"`)}</div>
    ${r ? `<button class="link danger" data-act="setmeal" data-d="${d}" data-m="${m}" data-id="">Eating out? Clear ${MEALS[m].toLowerCase()} on ${short(d)} only</button>` : ''}`, `${MEALS[m]}, ${fmtD(d)}`);
}
function eventDlg(e) {
  openDlg(e.id ? 'Edit event' : 'New event', `<form data-act="saveevent" data-id="${e.id || ''}"><label class="f">Title<input name="title" maxlength="120" value="${esc(e.title)}" required></label><div class="trio" style="grid-template-columns:1fr 1fr"><label class="f">Date<input type="date" name="date" value="${e.date}" required></label><label class="f">Time (optional)<input type="time" name="time" value="${esc(e.time)}"></label></div>
    <label class="f">Repeats<select name="repeat">${[['', 'Never'], ['weekly', 'Every week'], ['monthly', 'Every month'], ['yearly', 'Every year']].map(([k, n]) => `<option value="${k}" ${k === (e.repeat || '') ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="f">Note<textarea name="note" rows="2" maxlength="1000">${esc(e.note)}</textarea></label>
    ${e.id && !e.mine ? `<p class="mute small">Added by ${esc(e.owner)}</p>` : `<label class="row"><input type="checkbox" name="shared" ${e.shared === 0 ? '' : 'checked'}><span class="t">Share with everyone in the planner</span></label>`}
    <div class="btns l"><button class="pri">Save</button>${e.id ? `<button type="button" class="danger" data-act="delevent" data-id="${e.id}">Delete</button>` : ''}</div></form>`);
}

/* ── actions ── */
const form = f => Object.fromEntries(new FormData(f));
const saveLog = async (key, value, d = S.date) => { await api('PUT', 'log', { date: d, key, value }); (S.log[d] ??= {})[key] = value ?? undefined; };
const click = {
  close: () => dlg.close(),
  day: b => { S.date = b.dataset.v === 'today' ? today() : b.dataset.v; return show(); },
  month: b => { S.month = b.dataset.v; draw(); },
  calmode: b => { S.cal = b.dataset.v; keep.set('cal', S.cal); if (S.date >= '2027-01-01') S.month = S.date.slice(0, 7); draw(); },
  pick: b => { S.date = b.dataset.v; draw(); },
  goto: b => { S.date = b.dataset.v; location.hash = 'today'; },
  gotoprep: b => { S.week = b.dataset.v; location.hash = 'prep'; },
  week: b => { S.week = b.dataset.v; return show(); },
  water: async b => { const d = S.date, r = await api('POST', 'water', { date: d, ml: +b.dataset.v }); (S.log[d] ??= {}).water = r.value; draw(); },
  recipe: b => { S.from = b.dataset.w ? { id: b.dataset.id, week: b.dataset.w } : null; showRecipe(b.dataset.id, b.dataset.p ? +b.dataset.p : undefined); },
  uncook: b => { delete S.cook[b.dataset.id]; const y = dlg.scrollTop; showRecipe(b.dataset.id, +b.dataset.p); dlg.scrollTop = y; },
  variant: b => showRecipe(b.dataset.id, +b.dataset.p),
  usevariant: async b => {
    const r = await api('PUT', 'plan/variant', { week: S.from.week, from: S.from.id, to: b.dataset.id }); await loadPlan(); dlg.close(); draw();
    toast(r.changed ? `Changed to ${S.by[b.dataset.id].name}. Prep and shopping are updated.` : 'That meal is no longer planned this week');
  },
  variants: b => { const { d, m, id } = b.dataset, r = S.by[id]; openDlg(esc(r.group.name), `<p>Which one for ${S.scope === 'all' && runDays(d, m).length > 1 ? runDays(d, m).map(short).join(', ') : fmtD(d)}?</p><div class="recipes">${family(r).map(x => `<button class="rc" data-act="setmeal" data-d="${d}" data-m="${m}" data-id="${x.id}"><span>${esc(x.variant)}</span><span class="mute small">${x.kcal} kcal</span></button>`).join('')}</div><button class="link" data-act="swap" data-d="${d}" data-m="${m}">Back to all recipes</button>`); },
  ahead: b => {
    S.ahead = b.dataset.v; keep.set('ahead', S.ahead);
    const box = $('#dlg [data-act=swapsearch]'); if (!dlg.open || !box) return draw();
    for (const x of dlg.querySelectorAll('[data-act=ahead]')) x.setAttribute('aria-pressed', x.dataset.v === S.ahead);
    const { d, m } = box.dataset; $('#sl').innerHTML = recipeCards(m, box.value, 'setmeal', `data-d="${d}" data-m="${m}"`);
  },
  scale: b => showRecipe(b.dataset.id, +b.dataset.p),
  swap: b => swapDlg(b.dataset.d, b.dataset.m),
  scope: b => { S.scope = b.dataset.v; for (const x of dlg.querySelectorAll('[data-act=scope]')) x.setAttribute('aria-pressed', x.dataset.v === S.scope); },
  setmeal: async b => {
    const { d, m, id } = b.dataset, n = runDays(d, m).length, all = id && S.scope === 'all' && n > 1;
    if (all) await api('PUT', 'plan/run', { week: prepOf(d), meal: m, from: S.plan[d][m], to: id }); else await api('PUT', 'plan', { date: d, meal: m, recipe: id || null });
    await loadPlan(); dlg.close(); draw(); toast(!id ? 'Meal cleared' : `${S.by[id].name} on ${all ? n + ' days' : short(d)}. Shopping is updated.`);
  },
  menu: async b => {
    const pdf = b.dataset.v === 'pdf';
    if (!confirm(pdf ? 'Replace this week’s meals with the menu from your PDF?' : 'Put this week back to the original plan? Your swaps for the week will be lost.')) return;
    await api('POST', 'plan/week', { week: S.week, menu: b.dataset.v }); await loadPlan(); draw(); toast('Week updated');
  },
  hide: () => { S.hide = !S.hide; keep.set('hide', S.hide ? '1' : ''); draw(); },
  share: async () => {
    const l = essentials(shopping(S.week)).filter(e => !got(e)), t = `Shopping for ${dm(S.week)}\n` + S.lib.aisles.map(a => { const x = l.filter(e => e.it.aisle === a); return x.length ? `\n${a}\n` + x.map(e => `- ${e.it.name}: ${buyQty(e)}`).join('\n') + '\n' : ''; }).join('') + (S.shop.extras.some(x => !x.done) ? '\nExtras\n' + S.shop.extras.filter(x => !x.done).map(x => '- ' + x.text).join('\n') : '');
    if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    if (!navigator.clipboard) return toast('Sharing needs the https address of the planner');
    await navigator.clipboard.writeText(t); toast('List copied');
  },
  exdel: async b => { await api('DELETE', 'extras?id=' + b.dataset.id); await loadShop(S.week); draw(); },
  filter: b => { S.filter = b.dataset.v; draw(); },
  event: b => eventDlg(b.dataset.id ? S.events.find(e => e.id === +b.dataset.id) : { date: b.dataset.d }),
  delevent: async b => { if (!confirm('Delete this event?')) return; await api('DELETE', 'events?id=' + b.dataset.id); await loadEvents(); dlg.close(); draw(); },
  sensors: async () => {
    const l = await api('GET', 'ha/sensors'), f = $('#health'); if (!l.length) return toast('No health sensors found. Turn them on in the Home Assistant app.');
    for (const s of f.querySelectorAll('select')) { const cur = s.value; s.innerHTML = '<option value="">Not linked</option>' + l.map(x => `<option value="${esc(x.id)}" ${x.id === cur ? 'selected' : ''}>${esc(x.name)} (${esc(x.state)} ${esc(x.unit)})</option>`).join(''); }
    toast(`${l.length} sensors found. Pick yours from each list.`);
  },
  resetpw: b => openDlg(`New password for ${esc(b.dataset.n)}`, `<form data-act="setpw" data-id="${b.dataset.id}"><label class="f">New password (10 characters or more)<input name="password" type="password" minlength="10" autocomplete="new-password" required></label><button class="pri">Save password</button></form>`),
  logout: async () => { await api('POST', 'logout'); location.reload(); },
};
const change = {
  cook: b => { const c = S.cook[b.dataset.id] ??= new Set(); if (b.checked) c.add(b.dataset.k); else c.delete(b.dataset.k); },
  ate: async b => { await saveLog('ate:' + b.dataset.m, b.checked ? 1 : null); draw(); },
  habit: async b => { await saveLog('habit:' + b.dataset.id, b.checked ? 1 : null); draw(); },
  metric: async b => { await saveLog(b.dataset.k, b.value === '' ? null : +b.value); toast('Saved'); },
  note: async b => { await saveLog('note', b.value.trim() || null); toast('Note saved'); },
  tick: async b => { const k = b.dataset.k, q = b.checked ? +b.dataset.q : null; await api('PUT', 'tick', { week: S.week, item: k, qty: q }); if (q === null) delete S.shop.ticks[k]; else S.shop.ticks[k] = q; draw(); },
  exdone: async b => { await api('PUT', 'extras', { id: +b.dataset.id, done: b.checked }); await loadShop(S.week); draw(); },
  helping: async b => { S.home = await api('PUT', 'household', { recipe: b.dataset.id, helping: +b.value }); draw(); showRecipe(b.dataset.id); toast('Saved. Batches and shopping are updated.'); },
};
const submit = {
  extra: async f => { await api('POST', 'extras', { week: S.week, text: form(f).text }); await loadShop(S.week); draw(); $('[name=text]').focus(); },
  planit: async f => { const d = form(f); await api('PUT', 'plan', { ...d, recipe: f.dataset.id }); await loadPlan(); dlg.close(); draw(); toast(`Planned for ${fmtD(d.date)}`); },
  saveevent: async f => { const d = form(f), id = +f.dataset.id; await api(id ? 'PUT' : 'POST', 'events', { ...d, shared: !!d.shared, ...(id && { id }) }); await loadEvents(); dlg.close(); draw(); },
  profile: async f => {
    const d = form(f), old = S.me.settings.habits || [], names = [...new Set(d.habits.split('\n').map(s => s.trim()).filter(Boolean))];
    const habits = names.map(name => old.find(h => h.name === name) || { id: Math.random().toString(36).slice(2, 10), name });
    S.me = await api('PUT', 'settings', { name: d.name, goal: +d.goal, habits }); draw(); toast('Saved');
  },
  people: async f => { S.home = await api('PUT', 'household', { people: +form(f).people }); toast('Saved'); },
  health: async f => { S.me = await api('PUT', 'settings', { health: form(f) }); const r = await api('POST', 'ha/sync'); toast(r.updated ? `Linked. ${r.updated} readings synced.` : 'Saved. No readings yet.'); },
  adduser: async f => { await api('POST', 'users', form(f)); toast('Added. They can sign in now.'); await show(); },
  setpw: async f => { await api('PUT', 'users', { id: +f.dataset.id, password: form(f).password }); dlg.close(); toast('Password changed'); },
  password: async f => { await api('POST', 'password', form(f)); f.reset(); toast('Password changed. Other devices are signed out.'); },
  login: async f => { await api('POST', f.dataset.setup ? 'setup' : 'login', form(f)); await start(); },
};
const guard = fn => async (el, e) => {
  try { await fn(el, e); } catch (err) { const box = $('.err', el.closest?.('form') || document); if (box) box.textContent = err.message; else toast(err.message); if (el.type === 'checkbox') el.checked = !el.checked; }
};
const on = (type, map) => document.addEventListener(type, e => {
  const el = e.target.closest?.('[data-act]'), fn = el && Object.hasOwn(map, el.dataset.act) && map[el.dataset.act]; if (!fn) return;
  if (type === 'submit') { e.preventDefault(); const b = $('button.pri, button:not([type])', el); if (b?.disabled) return; if (b) b.disabled = true; guard(fn)(el, e).finally(() => { if (b) b.disabled = false; }); } else guard(fn)(el, e);
});
on('click', click); on('change', change); on('submit', submit);
document.addEventListener('input', e => {
  const a = e.target.dataset?.act;
  if (a === 'search') { S.q = e.target.value; $('#rl').innerHTML = recipeCards(S.filter, S.q, 'recipe'); }
  if (a === 'swapsearch') { const { d, m } = e.target.dataset; $('#sl').innerHTML = recipeCards(m, e.target.value, 'setmeal', `data-d="${d}" data-m="${m}"`); }
});
dlg.addEventListener('close', () => awake(false));
document.addEventListener('visibilitychange', () => { if (!document.hidden && dlg.open && $('#dlg .steps')) awake(true); });
document.addEventListener('toggle', e => { const k = e.target.dataset?.fold; if (k) S.open[e.target.open ? 'add' : 'delete'](k); }, true);
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
const tipFor = e => { const t = e.target.dataset?.tip; tip.hidden = !t; if (t) { const r = e.target.getBoundingClientRect(); tip.textContent = t; tip.style.left = Math.min(innerWidth - 70, Math.max(70, r.left + r.width / 2)) + 'px'; tip.style.top = Math.max(40, e.clientY) + 'px'; } };
document.addEventListener('pointermove', tipFor); document.addEventListener('pointerdown', tipFor);

/* ── shell ── */
function draw() {
  if (!S.me) return;
  main.innerHTML = V[S.view].html();
  nav.innerHTML = '<div class="brand">2027 Planner</div>' + Object.entries(TITLES).map(([k, n]) => `<a href="#${k}" ${S.view === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>${n}</a>`).join('');
}
let turn = 0;
async function show(top) {
  const t = ++turn, v = location.hash.slice(1); const view = Object.hasOwn(V, v) ? v : 'today';
  S.view = view;
  try { await V[view].load?.(); } catch (e) { if (S.me) toast(e.message); }
  if (t !== turn) return; draw(); if (top) scrollTo(0, 0);
}
async function refresh() {                                     // pick up what the other person changed
  if (!S.me || document.hidden || dlg.open || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) && document.activeElement.type !== 'checkbox') return;
  if (S.view === 'me') return;
  try { await Promise.all([loadPlan(), loadEvents(), api('GET', 'me').then(m => { if (m.household) S.home = m.household; })]); await show(); } catch { /* offline: keep what is on screen */ }
}
document.addEventListener('visibilitychange', refresh);
setInterval(() => { if (V[S.view]?.poll) refresh(); }, 20000);
let lastDay = today(); setInterval(() => { const t = today(); if (t !== lastDay) { if (S.date === lastDay) S.date = t; lastDay = t; S.week = nextPrep(t); refresh(); } }, 60000);
addEventListener('hashchange', () => { if (S.me) { if (dlg.open) dlg.close(); show(true); } });

function auth(setup) {
  nav.hidden = true; if (dlg.open) dlg.close();
  main.innerHTML = `<form class="auth" data-act="login" ${setup ? 'data-setup="1"' : ''}><img src="icon-180.png" alt=""><h1>${setup ? 'Set up your planner' : '2027 Planner'}</h1>${setup ? '<p class="mute">Create the first account. The setup code is in the planner’s log, or in its settings if you chose one.</p><label class="f">Setup code<input name="code" autocomplete="off" autocapitalize="none" required></label><label class="f">Your name<input name="name" maxlength="40" required></label>' : ''}
    <label class="f">Username<input name="username" autocomplete="username" autocapitalize="none" required></label><label class="f">Password${setup ? ' (10 characters or more)' : ''}<input name="password" type="password" autocomplete="${setup ? 'new-password' : 'current-password'}" ${setup ? 'minlength="10"' : ''} required></label><p class="err" role="alert"></p><button class="pri">${setup ? 'Create account' : 'Sign in'}</button></form>`;
}
async function start() {
  const m = await api('GET', 'me'); if (!m.user) return auth(m.setup);
  S.me = m.user; S.home = m.household; S.ha = m.ha; S.version = m.version;
  if (!S.lib) { S.lib = await api('GET', 'library'); S.by = Object.fromEntries(S.lib.recipes.map(r => [r.id, r])); }
  await Promise.all([loadPlan(), loadEvents()]); nav.hidden = false; await show(true);
}
start().catch(e => { main.innerHTML = `<div class="auth"><h1>Could not load</h1><p>${esc(e.message)}</p><button class="pri" data-act="logoutx">Reload</button></div>`; $('main button').onclick = () => location.reload(); });
