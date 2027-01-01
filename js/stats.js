/* PLAY STATS. Counts every round of every game: on this device always, and, when CLOUD is filled in, one nameless line per round online.
   Life of a round: see(id) = its rules are on screen, start() = playing, step(on) every frame, then end() or quit(). lap() and part() are for games with levels inside.
   Nothing here may ever break a game: storage and network failures are swallowed. */
export const CLOUD = { project: '' }; /* Firebase project id; empty = this device only */
const KEEP = 'play.stats', OPEN = 'play.open', IDLE = 45, AGAIN = 180, LAST = 25;
const now = () => Date.now(), day = (t = now()) => Math.floor(t / 864e5), here = (t = now()) => { const d = new Date(t); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); };
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), b => (b % 36).toString(36)).join('') + now().toString(36);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, store = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };

/* ---- adding up: the same sums for this device and for everybody ---- */
export const blank = () => ({ n: 0, done: 0, quit: 0, left: 0, skip: 0, sec: 0, solo: 0, rp: 0, first: 0, back: 0, win: 0, up: 0, down: 0, t: [] });
/* e: done, quit (stopped halfway), left (closed the page halfway), skip (read the rules and went back) */
export function add(a, r) {
  if (r.e === 'skip') { a.skip++; return a; }
  a.n++; a[r.e]++; a.sec += r.s; if (r.n === 1) a.first++; if (r.cb) a.back++; if (r.so) { a.solo++; if (r.rp) a.rp++; }
  if (r.e === 'done') { if (r.r === 0) a.win++; a.t.push(r.s); if (a.t.length > LAST) a.t.shift(); }
  if (r.th > 0) a.up++; if (r.th < 0) a.down++; return a;
}
const mid = L => { if (!L.length) return null; const s = [...L].sort((a, b) => a - b), i = s.length >> 1; return s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2; };
const part = (a, b) => b ? a / b : null, pull = (a, b, p, k) => (a + p * k) / (b + k);
/* what the numbers say. score: 0 to 100, only from five rounds on. Few rounds pull it to the middle, so that one lucky round does not win */
export function sum(a) {
  const again = part(a.rp, a.solo), fin = part(a.done, a.n), th = a.up + a.down, like = part(a.up, th), back = part(a.back, a.first);
  const score = a.n < 5 ? null : Math.round(100 * (.45 * Math.min(1, pull(a.rp, a.solo, .3, 4) / .6) + .25 * pull(a.done, a.n, .8, 4) + .2 * pull(a.up, th, .5, 3) + .1 * Math.min(1, pull(a.back, a.first, .3, 2))));
  return { rounds: a.n, min: a.sec / 60, again, fin, like, votes: th, back: back == null ? null : Math.min(1, back), days: a.first + a.back, win: part(a.win, a.done), time: mid(a.t), per: part(a.sec, a.n), halfway: part(a.quit + a.left, a.n), skip: part(a.skip, a.skip + a.n), score };
}

/* ---- this device ---- */
const S = Object.assign({ v: 1, g: {}, q: [], share: true, maker: false }, load(KEEP, {})); const keep = () => store(KEEP, S);
if (/[?&]maker\b/.test(location.search)) { S.maker = true; keep(); }
const G = id => S.g[id] || (S.g[id] = { a: blank(), th: 0, day: 0, k: 0 });
let R = null, wait = null, prev = null, seen = null, t0 = 0, act = 0, saved = 0;
function open() {
  const g = G(seen.id), d = here(); R = { i: rid(), g: seen.id, e: 'left', s: 0, n: Math.min(999, ++g.k), rp: prev && prev.g === seen.id && now() - prev.at < AGAIN * 1e3 ? 1 : 0, cb: g.day && g.day !== d ? 1 : 0, r: -1, th: 0, lv: seen.lvl, so: seen.solo ? 1 : 0, tc: seen.touch ? 1 : 0, d: day() };
  g.day = d; t0 = 0; act = now(); saved = 0; keep();
}
function close(e, r) { if (!R) return; R.e = e; R.s = Math.round(R.s); if (r != null) R.r = r; prev = { g: R.g, at: now() }; store(OPEN, null); send(); wait = R; R = null; }
/* a finished round waits for its thumb until the player moves on */
function send() { if (!wait) return; const r = wait; wait = null; book(r); }
function book(r) { add(G(r.g).a, r); if (CLOUD.project && S.share) { S.q.push(r); if (S.q.length > 200) S.q.shift(); } keep(); flush(); }
export const stats = {
  see(id, o = {}) { send(); R = null; seen = { id, solo: !!o.solo, lvl: o.lvl | 0, touch: !!o.touch }; },
  start() { if (seen) open(); },
  /* every frame; on = being played right now. Real seconds, not game seconds; time without a touch or key does not count */
  step(on) { const t = now(); if (R && on && t0) { if (t - act < IDLE * 1e3) R.s += Math.min(1, (t - t0) / 1e3); if (t - saved > 3e3) { saved = t; store(OPEN, R); } } t0 = on ? t : 0; },
  end(rank) { close('done', rank); }, quit() { if (R && R.s < 2 && !seen.ran) { G(R.g).k--; R = null; store(OPEN, null); } /* under two seconds is not a round */ if (R) close('quit'); else if (seen && !seen.ran) { book({ i: rid(), g: seen.id, e: 'skip', s: 0, n: 0, rp: 0, cb: 0, r: -1, th: 0, lv: seen.lvl, so: seen.solo ? 1 : 0, tc: seen.touch ? 1 : 0, d: day() }); } send(); seen = null; },
  /* a game with levels: part(won) closes one, lap() opens the next */
  part(won) { if (!R) return; seen.ran = 1; close('done', won ? 0 : 5); }, lap() { if (!R && seen) { send(); open(); } },
  thumb(v) { if (!wait) return; wait.th = v; G(wait.g).th = v; keep(); }, last: id => G(id).th, done: send,
  get maker() { return S.maker; }, get share() { return S.share; }, set share(v) { S.share = !!v; if (!v) S.q = []; keep(); },
  mine: id => (S.g[id] || { a: blank() }).a,
  /* to paste into the chat */
  text: () => JSON.stringify({ stats: 1, day: here(), g: Object.fromEntries(Object.entries(S.g).map(([k, g]) => [k, { ...g.a, th: g.th }])) }), now: () => R, online: () => !!CLOUD.project, flush
};
for (const e of ['pointerdown', 'keydown', 'touchstart']) addEventListener(e, () => { act = now(); }, { passive: true, capture: true });
/* the last visit ended in the middle of a round */ { const o = load(OPEN, null); store(OPEN, null); if (o && o.g && o.s >= 1) { o.e = 'left'; o.s = Math.round(o.s); book(o); } }
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; if (R) store(OPEN, R); else send(); });
addEventListener('pagehide', e => { if (R && !e.persisted && R.s >= 1) { store(OPEN, null); R.e = 'left'; R.s = Math.round(R.s); const r = R; R = null; book(r); } else send(); });

/* ---- online (Firestore by plain web requests; nothing to load) ---- */
const base = () => `https://firestore.googleapis.com/v1/projects/${CLOUD.project}/databases/(default)/documents`, FIELDS = ['s', 'n', 'rp', 'cb', 'r', 'th', 'lv', 'so', 'tc', 'd'];
const pack = r => ({ fields: { g: { stringValue: r.g }, e: { stringValue: r.e }, mk: { integerValue: S.maker ? 1 : 0 }, ...Object.fromEntries(FIELDS.map(k => [k, { integerValue: Math.max(-1, Math.min(k === 's' ? 7200 : 99999, r[k] | 0)) }])) } });
let busy = false;
async function flush() {
  if (!CLOUD.project || busy || !S.q.length || !S.share) return; busy = true;
  try { while (S.q.length) { const r = S.q[0]; const a = await fetch(`${base()}/plays?documentId=${r.i}`, { method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'content-type': 'application/json' }, body: JSON.stringify(pack(r)) });
    /* 409 = it had arrived already; 400, 403 = refused for good; anything else: try again at the next round */ if (!a.ok && ![400, 403, 409].includes(a.status)) break; S.q = S.q.filter(q => q.i !== r.i); keep(); } } catch (e) { } busy = false;
}
let all = null, allAt = 0;
/* everybody's newest 1500 rounds, added up per game: { dash: sums, ... }; who = all, others (without the maker) */
export async function world(who = 'all') {
  if (!CLOUD.project) return null;
  if (!all || now() - allAt > 6e5) { const a = await fetch(`${base()}:runQuery`, { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'plays' }], orderBy: [{ field: { fieldPath: 'd' }, direction: 'DESCENDING' }], limit: 1500 } }) }); if (!a.ok) throw new Error('stats ' + a.status);
    all = (await a.json()).filter(q => q.document).map(q => Object.fromEntries(Object.entries(q.document.fields).map(([k, v]) => [k, v.integerValue != null ? +v.integerValue : v.stringValue]))); allAt = now(); }
  const o = {}; for (const r of [...all].reverse()) if (who === 'all' || !r.mk) add(o[r.g] || (o[r.g] = blank()), r); return o;
}
flush();
