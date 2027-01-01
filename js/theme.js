/* THEMES: the same game in another world. Looks and words only: never sizes, physics, scores or stats.
   An event says which worlds it can be played in: themes: ['farm', 'space', ...]; the first one is the look it was made with and needs no theme file.
   main.js calls wear(e) before the event is built; while it runs, `now.t` is the theme (null = the first look).
   A theme = { id, name, col: [background, accent] of its button, words: [[RegExp, text]..], tint: { colour: colour } for flying bits, props: { tree: b => .. } drawn instead of props.js, <event id>: { .. } whatever that event asks for with own(id) }.
   New theme: make th_<id>.js, call add(..) in it and import it in main.js. New event: give it themes: [..] and ask own('<id>') where it draws. */
const KEEP = 'play.theme', ALL = new Map([['farm', { id: 'farm', name: 'Farm', col: ['#2fa848', '#ffd23f'] }]]);
export const now = { t: null, /* the shared world of a game without one of its own, see worlds.js */ w: null }; let SHARE = {}; export const worlds = o => { SHARE = o; }; const EVERY = ['farm', 'space', 'cyber', 'fantasy'];
export const add = t => { ALL.set(t.id, t); }, list = e => (e.themes || EVERY).map(id => ALL.get(id)).filter(Boolean);
let want = ''; try { want = localStorage.getItem(KEEP) || ''; } catch (e) { }
/* the theme this event will be in: the one you chose, if it has it */ export const pick = e => { const L = list(e); return L.find(t => t.id === want) || L[0] || null; };
export const choose = id => { want = id; try { localStorage.setItem(KEEP, id); } catch (e) { } };
export const wear = e => { const L = e ? list(e) : [], t = e ? pick(e) : null; now.t = t && t !== L[0] ? t : null; now.w = now.t && !now.t[e.id] && SHARE[now.t.id] || null; document.body.dataset.theme = now.t ? now.t.id : ''; seen.clear(); return now.t; };
/* what the theme has for this event, or {} */ export const own = id => now.t && now.t[id] || {};
/* words on signs, in bursts, panels and rules */ const seen = new Map();
export const tx = s => { const W = now.w ? now.w.words : now.t && now.t.words; if (!W || typeof s !== 'string') return s; let r = seen.get(s); if (r == null) { r = W.reduce((a, [q, w]) => a.replace(q, w), s); if (seen.size > 900) seen.clear(); seen.set(s, r); } return r; };
/* colours of flying bits */ export const tint = c => now.t && now.t.tint && now.t.tint[c] || c;
/* a prop another world draws its own way: export const tree = prop('tree', (b, o) => ..) */
export const prop = (k, f) => (b, ...a) => { const q = now.w && now.w.props && now.w.props[k] || now.t && now.t.props && now.t.props[k]; return q ? q(b, f, ...a) : f(b, ...a); };
