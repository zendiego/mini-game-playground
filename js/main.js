/* MINI-GAME PLAYGROUND: the running order. Title, cast, events, tables, podium. */
import { pad, use, rules, gl } from './pad.js'; import { letters, stage, drop, size, look, draw, listen, pads, view, cam, held, touch, aside } from './core.js';
import { CAST, who } from './people.js'; import { GAMES } from './cast_more.js';
import { clamp } from './geo.js';
import { wear, list as worlds, pick as worn, choose } from './theme.js'; import './th_space.js'; import './th_cyber.js'; import './th_fantasy.js'; import './worlds.js'; import { deck } from './decor.js';
import { awake, stir, state as awakeBy } from './awake.js';
import { calm } from './rowdy.js';
import { hud, screen, ui, clear, uiKeys, buckle, MED, $, esc, keyed } from './ui.js';
import * as snd from './sound.js';
import { stats } from './stats.js'; import { lab, thumbs, thumbed } from './lab.js';
import { Home, podium } from './home.js';
 import flop from './ev_flop.js'; /* the mower race made way for the corn; its file is still there: './ev_mow.js' */ import corn from './ev_corn.js'; import kebab from './ev_kebab.js'; import birdie from './ev_birdie.js'; import hurd from './ev_hurd.js'; import relay from './ev_relay.js'; import mount from './ev_mount.js'; import donk from './ev_donk.js';
 import haul from './ev_haul.js'; import barn from './ev_barn.js'; import skil from './ev_skillet.js';
import trail from './ev_trail.js'; import tub from './ev_tub.js'; import silo from './ev_silo.js';
 import vault from './ev_vault.js';
 import leap from './ev_leap.js';
/* the old truck pull made way for the catapult; its file is still there: './ev_pull.js' */ import cata from './ev_cata.js'; import sack from './ev_sack.js';
 import banjo from './ev_banjo.js'; import rope from './ev_rope.js';
import bull from './ev_bull.js'; import toot from './ev_toot.js';
import chop from './ev_chop.js'; import shear from './ev_shear.js'; import cats from './ev_cats.js';
import slap from './ev_slap.js'; import arm from './ev_arm.js'; import duck from './ev_duck.js'; import noon from './ev_noon.js';
 import milk from './ev_milk.js'; import hurl from './ev_hurl.js'; import stax from './ev_stax.js'; import egg from './ev_egg.js';
import flap from './ev_flap.js'; import suds from './ev_suds.js'; import tooth from './ev_tooth.js'; import gum from './ev_gum.js'; import box from './ev_box.js'; import plane from './ev_plane.js';

/* BENCHED on 2027-01-01 (user's choice); files, pictures and scores are kept, to bring one back import './ev_<id>.js' and add it here: spit, pie, husk, hog, mullet, dogs, spud, mud, dash, row, gourd, fish, hen, axe, high */
export const EVENTS = [milk, flop, corn, haul, barn, skil, trail, tub, silo, vault, leap, cata, sack, banjo, rope, bull, toot, hurl, chop, shear, cats, slap, arm, duck, noon, stax, egg, flap, suds, tooth, gum, box, plane, kebab, birdie, hurd, relay, mount, donk];
const { sfx } = snd, pick = a => a[Math.random() * a.length | 0];
const KEEP = 'holler.save', SAVE = Object.assign({ best: {}, me: 'earl', lvl: 1, gus: false, wins: 0 }, (() => { try { return JSON.parse(localStorage.getItem(KEEP)) || {}; } catch (e) { return {}; } })()); /* a track that got longer: its old best times do not count any more */ if (!(SAVE.rev >= 2)) delete SAVE.best.hurd; if (!(SAVE.rev >= 3)) { /* the vault adds up six animals now */ delete SAVE.best.vault; SAVE.rev = 3; } if (!(SAVE.rev >= 4)) { /* new targets at the catapult */ delete SAVE.best.cata; SAVE.rev = 4; }
const keep = () => { try { localStorage.setItem(KEEP, JSON.stringify(SAVE)); } catch (e) { } };
const LV = [['EASY', .34], ['NORMAL', .52], ['HARD', .72]], PTS = [10, 7, 5, 3, 2, 1];
let side = false, home = null, run = null, act = null, timers = [], paused = false, busy = false;
const after = (s, f) => timers.push([s, f]);

/* ---- menus ---- */
function goHome() { wear(null); act = null; run = null; timers = []; hud.show(false); if (home && home.dead) home = null; if (!home) home = new Home(); listen(uiKeys); snd.level(.5); snd.play('porch'); }
function title() {
  goHome(); home.mode = 'title'; home.cast(view.tall ? ['meemaw', 'dale', 'cletus', 'loretta'] : ['wanda', 'earl', 'meemaw', 'dale', 'cletus', 'tammy', 'otis', 'scooter', 'smoke']);
  screen(`<div class="scr" id="title"><div><h1>MINI-GAME <span>PLAYGROUND</span></h1><div class="sub">${EVENTS.length} SMALL GAMES. PLAY THEM, RATE THEM, MAKE THEM BETTER.</div></div><div class="menu"><button data-k="one" data-first>PICK A GAME<small>ONE AT A TIME</small></button><button class="alt" data-k="few">MIX<small>4 GAMES BY CHANCE</small></button><button class="alt" data-k="all">PLAY ALL<small>${EVENTS.length} IN A ROW</small></button><button class="alt" data-k="lab">STATS<small>HOW GOOD IS IT?</small></button></div></div>`,
    k => { if (k === 'hover') return; if (k === 'lab') return openLab(); const L = k === 'all' ? EVENTS.slice() : k === 'few' ? EVENTS.slice().sort(() => Math.random() - .5).slice(0, 4) : null; cast(L); });
}
const img = (d, id) => `img/${d}_${id}.webp`, bars = c => ['ZIP zip', 'HEFT heft', 'AIM aim', 'GRIT grit'].map(q => { const [l, k] = q.split(' '); return `<div>${l}<p>${[1, 2, 3, 4, 5].map(i => `<u class="${i <= c[k] ? 'f' : ''}"></u>`).join('')}</p></div>`; }).join('');
function cast(list, tab, pick) { /* one tab per game they come from (GAMES in cast_more.js); only that tab's pictures are loaded */
  goHome(); home.mode = 'cast'; const gm = c => c.g || 'holler', free = c => !c.secret || SAVE.gus; let id = pick || SAVE.me; if (!who(id)) id = CAST[0].id; if (!tab) tab = gm(who(id)); const L = CAST.filter(c => gm(c) === tab);
  const short = c => { const w = c.name.split(' '); return c.g ? c.name : /^(BIG|BROTHER|CAPTAIN|COUSIN)$/.test(w[0]) ? w[1] : w[0]; }, turn = (g, i) => { const c = CAST.filter(c => gm(c) === g && free(c)); cast(list, g, i || (gm(who(id)) === g ? id : c[0].id)); };
  const lv = () => LV.forEach((_, i) => document.querySelector(`[data-k=lv${i}]`).classList.toggle('on', i === SAVE.lvl));
  const show = () => { const c = who(id); home.one(id); document.querySelectorAll('.card').forEach(b => b.classList.toggle('on', b.dataset.k === id)); let q = $('one').querySelector('.row'); $('one').querySelectorAll(':scope > :not(.row)').forEach(e => e.remove()); if (!q) { q = document.createElement('div'); q.className = 'row'; q.innerHTML = '<button class="alt" data-k="back" data-s="back">BACK</button><button data-k="go" data-go>LET\'S PLAY</button>'; $('one').append(q); q.querySelectorAll('button').forEach(b => b.onclick = () => { sfx(b.dataset.s || 'pick'); if (b.dataset.k === 'back') return title(); SAVE.me = id; keep(); list ? games(list) : events(); }); } q.insertAdjacentHTML('beforebegin', `<h3>${c.name}</h3><div class="fr">${c.from}</div><div class="tg">${c.tag}</div><div>${c.bio}</div><div class="st">${bars(c)}</div>`); };
  screen(`<div class="scr" id="cast"><div class="left"><h2>PICK A PLAYER</h2><div id="deck"><div id="gt">${GAMES.map(([g, n]) => `<button class="${g === tab ? 'on' : ''}" data-k="g_${g}" data-s="tick">${n}</button>`).join('')}<button data-k="any" data-s="pick" aria-label="Surprise me">?</button></div><div id="cards" class="${L.length > 15 ? 'many' : ''}">${L.map(c => `<button class="card ${free(c) ? '' : 'lock'}" data-k="${c.id}" data-hover="1" data-s="tick" ${c.id === id ? 'data-first' : ''}><img src="${img('c', c.id)}" alt=""><span>${free(c) ? short(c) : '???'}</span></button>`).join('')}</div></div><div class="lv">${LV.map((l, i) => `<button class="alt" data-k="lv${i}">${l[0]}</button>`).join('')}</div></div><div class="gap"></div><div id="one" class="glass"></div></div>`,
    (k, b) => { if (k === 'hover') { k = b.dataset.k; if (!who(k) || b.classList.contains('lock')) return; } if (/^lv/.test(k)) { SAVE.lvl = +k[2]; keep(); return lv(); } if (k === 'go') { SAVE.me = id; keep(); return list ? games(list) : events(); } if (k === 'back') return title(); if (k === 'any') { const A = CAST.filter(c => c.id !== id && free(c)), c = A[Math.random() * A.length | 0]; return turn(gm(c), c.id); } if (/^g_/.test(k)) return turn(k.slice(2)); if (who(k) && !b.classList.contains('lock')) { if (id === k && b.dataset.key) { SAVE.me = id; keep(); return list ? games(list) : events(); } id = k; show(); } });
  lv(); show();
}
function events() {
  goHome(); home.mode = 'title'; home.cast([]);
  screen(`<div class="scr shade" id="evs"><h2>PICK A GAME</h2><div id="evg">${EVENTS.map((e, i) => { const b = SAVE.best[e.id]; return `<button class="ev" data-k="${e.id}" ${i ? '' : 'data-first'}><img src="${img('e', e.id)}" alt=""><div><strong>${e.name}</strong><small>${b ? `<i>${e.fmt(b.v)}</i>` : ''}</small></div></button>`; }).join('')}</div><button class="alt" data-k="back" data-s="back">BACK</button></div>`,
    k => { if (k === 'back') return cast(null); const e = EVENTS.find(e => e.id === k); if (e) { run = { list: [e], i: 0, pts: {}, foes: foes(), one: true }; begin(); } });
}
const openLab = () => { goHome(); home.mode = 'title'; home.cast([]); lab(EVENTS, { back: title, play: e => { run = { list: [e], i: 0, pts: {}, foes: foes(), one: true }; begin(); } }); };
const foes = () => CAST.filter(c => c.id !== SAVE.me && !c.secret).sort(() => Math.random() - .5).slice(0, 5).map(c => c.id);
function games(list) { run = { list, i: 0, pts: {}, med: {}, foes: foes() }; [SAVE.me, ...run.foes].forEach(id => { run.pts[id] = 0; run.med[id] = [0, 0, 0]; }); begin(); }

/* ---- one event ---- */
/* s 0 to 1: how well somebody does today */
const form = (c, e, r = Math.random) => clamp(LV[SAVE.lvl][1] + (c[e.stat] - 3) * .05 + (r() + r() + r() - 1.5) * .34);
function begin() {
  const e = run.list[run.i]; if (home) { drop(home.s); home = null; } cam.clearViewOffset(); timers = []; side = false; paused = false; hud.wipe(); clear();
  const G = { me: who(SAVE.me), foes: run.foes.map(who), lvl: SAVE.lvl, one: !!run.one, after, hud, sfx, form: (c, r) => form(c, e, r), /* a stat as -1 .. 1 */ stat: k => (who(SAVE.me)[k] - 3) / 2, over: false,
    count(f) { ['3', '2', '1'].forEach((n, i) => after(i * .62, () => { hud.pop(n, '', .58); sfx('count'); })); after(1.86, () => { hud.pop('GO!', 'good', .7); sfx('go'); f(); }); },
    finish(v, o = {}) { if (G.over) return; G.over = true; after(o.wait == null ? 1.3 : o.wait, () => result(e, v, o)); } };
  stats.see(e.id, { solo: run.one, lvl: SAVE.lvl, touch }); G.part = stats.part; G.lap = stats.lap;
  calm(e.gz); document.body.classList.toggle('gz', !!e.gz); dress(e, G);
}
/* build it in the chosen world (theme.js) and show its start card; another world on the card = build it again */
/* the rules, for whoever is playing: thumbs, keys or a controller */
const how = e => (pad.on ? rules(e.id, e.keys) : touch ? e.touch : e.keys).map(q => `<div>${keyed(q)}</div>`).join('');
function dress(e, G, again) {
  use(e.id);
  if (act) { if (act.end) act.end(); drop(act.scene); hud.wipe(); cam.clearViewOffset(); } wear(e); const W = worlds(e), on = worn(e); act = e.make(G); deck(e.id, act.scene); act.G = G; act.live = false; listen(uiKeys); snd.level(.32); snd.play(e.song === 'barn' ? 'porch' : e.song);
  side = true; screen(`<div class="mid side"><h2>${e.name}</h2>${run.one ? '' : `<div class="real">GAME ${run.i + 1} OF ${run.list.length}</div>`}<p class="joke">${e.joke}</p>${W.length > 1 ? `<div class="thm"><span>THEME</span>${W.map(t => `<button data-k="th:${t.id}" data-s="tick" class="${t === on ? 'on' : ''}" ${again && t === on ? 'data-first' : ''} style="--a:${t.col[0]};--b:${t.col[1]}">${t.name}</button>`).join('')}</div>` : ''}<div class="how">${how(e)}</div><div class="row"><button class="alt" data-k="quit" data-s="back" data-b>QUIT</button><button data-k="go" data-go ${again ? '' : 'data-first'}>START</button></div></div>`,
    k => { if (k === 'quit') return leave(); if (k.startsWith('th:')) { choose(k.slice(3)); return dress(e, G, 1); } if (k === 'go') { side = false; aside(0); clear(); hud.show(true); listen({ down: (q, v) => q === 'esc' ? pause() : q === 'mute' ? mute() : act && act.live && !G.over && act.down && act.down(q, v), up: (q, v) => act && act.live && act.up && act.up(q, v) }); snd.level(.42); act.live = true; stats.start(); act.start(); } });
}
function leave() { stats.quit(); side = false; cam.clearViewOffset(); const d = act; if (d && d.end) d.end(); act = null; hud.show(false); if (d) drop(d.scene); const one = run && run.one; run = null; paused = false; one ? events() : title(); }
const VERN = 'VERN', DAR = 'DARLENE';
const TALK = { top: [['I HAVEN\'T SEEN ANYTHING LIKE IT SINCE THE FIRE.', 'WHICH FIRE, VERN?'], ['THAT IS HOW YOU DO IT, FOLKS.', 'MY EX-HUSBAND NEVER ONCE DID IT LIKE THAT.'], ['SOMEBODY CHECK THAT ONE FOR A TAIL.', 'IT\'S JUST TALENT, VERN. YOU WOULDN\'T RECOGNIZE IT.']], mid: [['RESPECTABLE. LIKE A CLEAN TRUCK.', 'NOBODY TRUSTS A CLEAN TRUCK, VERN.'], ['NOT BAD, NOT GOOD, JUST KINDA THURSDAY.', 'I\'VE MARRIED WORSE.'], ['THE JUDGES ARE DELIBERATIN\'.', 'THE JUDGES ARE EATIN\', VERN.']], low: [['WELL. THEY SHOWED UP.', 'AND THEY WORE SHOES. THAT\'S SOMETHIN\'.'], ['THAT\'S GONNA HURT IN THE MORNIN\'.', 'IT HURT ME, AND I WAS SITTIN\' DOWN.'], ['BLESS THEIR HEART.', 'BLESS IT TWICE.']] };
function result(e, v, o) {
  if (!run) return; side = false; const me = SAVE.me, S = [{ id: me, v }, ...run.foes.map(id => ({ id, v: o.foes && o.foes[id] != null ? o.foes[id] : e.cpu(form(who(id), e)) }))]; S.sort((a, b) => e.low ? a.v - b.v : b.v - a.v || (a.id === me ? -1 : 1)); const r = S.findIndex(q => q.id === me);
  if (!run.one) S.forEach((q, i) => { run.pts[q.id] += PTS[i]; if (i < 3) run.med[q.id][i]++; }); const b = SAVE.best[e.id], rec = v != null && isFinite(v) && (!b || (e.low ? v < b.v : v > b.v)); if (rec) { SAVE.best[e.id] = { v, who: me }; } keep(); run.last = S; stats.end(r);
  sfx(r < 3 ? 'cheer' : 'aww'); if (r === 0) after(.5, () => sfx('yeehaw')); listen(uiKeys); hud.show(false); if (act) { act.end && act.end(); } snd.level(.3); if (e.song === 'barn') snd.play('porch'); const L = r === 0 ? (e.talk && Math.random() < .6 ? e.talk.top : pick(TALK.top)) : r < 4 ? pick(TALK.mid) : (e.talk && Math.random() < .6 ? e.talk.low : pick(TALK.low));
  cam.clearViewOffset(); screen(`<div class="mid res"><div class="rl"><div class="medal">${r < 3 ? buckle(MED[r]) : ''}</div><h2>${['FIRST PLACE!', 'SECOND PLACE!', 'THIRD PLACE!', 'FOURTH. SO CLOSE.', 'FIFTH. OUT OF SIX.', 'DEAD LAST, BUT LOUD.'][r]}</h2><div>${e.name}: <b>${e.fmt(v)}</b>${rec ? ' <i>YOUR BEST YET</i>' : ''}</div><div class="talk"><div><b>${VERN}:</b> ${L[0]}</div><div><b>${DAR}:</b> ${L[1]}</div></div></div><div class="rr"><table>${S.map((q, i) => `<tr class="${q.id === me ? 'me' : ''}"><td>${i + 1}</td><td>${who(q.id).name}<span class="fr">${who(q.id).from}</span></td><td class="n">${e.fmt(q.v)}</td></tr>`).join('')}</table></div>${thumbs(e.id)}<div class="row">${run.one ? '<button class="alt" data-k="back" data-s="back">GAMES</button><button data-k="again" data-first data-go>AGAIN!</button>' : '<button data-k="next" data-first data-go>STANDINGS</button>'}</div></div>`,
    (k, b) => { if (thumbed(k, b)) return; stats.done(); if (k === 'again') { drop(act && act.scene); act = null; begin(); } if (k === 'back') leave(); if (k === 'next') table(); });
}
function table() {
  const L = Object.keys(run.pts).sort((a, b) => run.pts[b] - run.pts[a] || (a === SAVE.me ? -1 : 1)), last = run.i === run.list.length - 1;
  screen(`<div class="mid"><h2>${last ? 'FINAL STANDINGS' : 'STANDINGS SO FAR'}</h2><div class="real">AFTER ${run.i + 1} OF ${run.list.length} GAMES</div><table>${L.map((id, i) => `<tr class="${id === SAVE.me ? 'me' : ''}"><td>${i + 1}</td><td>${who(id).name}</td><td>${run.med[id].map((n, k) => n ? buckle(MED[k]).repeat(n > 3 ? 1 : n) + (n > 3 ? '×' + n : '') : '').join('')}</td><td class="n">${run.pts[id]}</td></tr>`).join('')}</table>${last ? '' : `<div>NEXT UP: <b>${run.list[run.i + 1].name}</b></div>`}<div class="row"><button data-k="next" data-first data-go>${last ? 'TO THE PODIUM' : 'NEXT GAME'}</button></div></div>`, () => { drop(act && act.scene); act = null; if (last) finale(L); else { run.i++; begin(); } });
}
function finale(L) {
  wear(null);
  const r = L.indexOf(SAVE.me), c = who(SAVE.me); const p = podium(L, SAVE.me); act = { scene: p.scene, step: p.step, live: true, show: true }; snd.level(.5); snd.play('fire'); sfx('cheer'); after(.6, () => sfx('yeehaw')); let gus = ''; if (r === 0) { SAVE.wins++; if (!SAVE.gus) { SAVE.gus = true; gus = '<div><i>SOMETHING TALL STEPPED OUT OF THE TREE LINE. COUSIN GUS JOINS THE CAST.</i></div>'; } } keep(); listen(uiKeys);
  screen(`<div class="mid low"><h2>${r === 0 ? 'CHAMPION!' : r < 3 ? 'ON THE PODIUM!' : 'NEXT TIME!'}</h2><div><b>${c.name}:</b> "${r < 3 ? c.win : c.lose}"</div>${gus}<div class="row"><button data-k="t" data-first>BACK TO THE START</button></div></div>`, () => { drop(act.scene); act = null; run = null; title(); });
}
function pause() { if (paused || !act || !act.live || act.show || act.G.over) return; paused = true; snd.level(.15); for (const k in held) held[k] = false; const L = act; listen(uiKeys); screen(`<div class="mid"><h2>PAUSED</h2><div class="row"><button class="alt" data-k="quit" data-s="back">QUIT</button><button data-k="go" data-first data-go data-b>CARRY ON</button></div></div>`, k => { if (k === 'quit') return leave(); clear(); paused = false; snd.level(.42); const G = L.G; listen({ down: (q, v) => q === 'esc' ? pause() : q === 'mute' ? mute() : act && act.live && !G.over && act.down && act.down(q, v), up: (q, v) => act && act.live && act.up && act.up(q, v) }); }); }
function mute() { const m = snd.mute(); $('bm').textContent = m ? 'SOUND OFF' : 'SOUND ON'; }
$('bm').textContent = snd.muted ? 'SOUND OFF' : 'SOUND ON'; $('bm').onclick = e => { snd.wake(); mute(); e.target.blur(); }; $('bq').onclick = e => { e.target.blur(); pause(); };
for (const t of ['pointerdown', 'keydown', 'touchend']) addEventListener(t, () => snd.wake(), { passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
/* the phone stays on from the event's rules to its result, not on menus and not on pause */ awake(() => act && !paused);
/* a tap anywhere on the picture goes to the event */
$('gl').addEventListener('pointerdown', e => { if (act && act.live && !paused && !(act.G && act.G.over) && act.tap) { hud.touch(e, 0); act.tap(e.clientX, e.clientY, e); hud.touch(e, 1); } });
$('gl').addEventListener('pointermove', e => { if (act && act.live && !paused && !(act.G && act.G.over) && act.move) act.move(e.clientX, e.clientY, e); hud.touch(e, 2); }); for (const t of ['pointerup', 'pointercancel']) $('gl').addEventListener(t, e => { hud.touch(e, 3); if (act && act.live && act.lift) act.lift(e.clientX, e.clientY, e); });
addEventListener('contextmenu', e => e.preventDefault());
/* ---- a controller is picked up, put down, or its cable comes out ---- */
const hint = $('padhint'), note = $('padnote'); let noteT = 0; const tell = t => { note.innerHTML = t; note.classList.remove('hide'); clearTimeout(noteT); noteT = setTimeout(() => note.classList.add('hide'), 4000); };
/* what the buttons do on a menu, in the corner */
const hints = () => { const h = !pad.on ? '' : document.getElementById('cast') ? gl('A') + 'PICK' + gl('B') + 'BACK' + gl('LB') + gl('RB') + 'GAMES' + gl('Y') + 'ANYBODY' + gl('MENU') + 'PLAY' : ui.querySelector('[data-k=go][data-b]') ? gl('A') + 'PICK' + gl('B') + 'CARRY ON' : ui.querySelector('.thm') ? gl('A') + 'PICK' + gl('B') + 'QUIT' + gl('LB') + gl('RB') + 'THEME' + gl('MENU') + 'START' : ui.querySelector('#lab') ? gl('A') + 'PICK' + gl('B') + 'BACK' + gl('LB') + gl('RB') + 'SORT' : ui.querySelector('[data-k=back]') ? gl('A') + 'PICK' + gl('B') + 'BACK' : ui.querySelector('button') ? gl('A') + 'PICK' : act && act.live && !act.show ? gl('MENU') + 'PAUSE' : ''; if (h !== hint._h) hint.innerHTML = hint._h = h; hint.classList.toggle('hide', !h); };
pad.swap.push(on => { if (on) snd.wake(); const h = ui.querySelector('.mid.side .how'); if (h && act && run) h.innerHTML = how(run.list[run.i]); });
pad.here = strange => tell(strange ? '<b>CONTROLLER FOUND</b> This browser does not know its layout, so some buttons may be mixed up. Chrome or Edge should get it right.' : '<b>CONTROLLER READY</b>' + (snd.asleep() ? ' For sound, click once or press any key: the browser wants that.' : ''));
pad.gone = () => { pause(); tell('<b>CONTROLLER GONE</b> Plug it in or wake it up, or go on with the ' + (touch ? 'screen.' : 'keyboard.')); };

/* ---- every frame ---- */
let last = 0, slow = 0, frames = 0;
export function tick(dt) {
  if (!paused) { for (const t of timers.slice()) { t[0] -= dt; if (t[0] <= 0) { timers.splice(timers.indexOf(t), 1); t[1](); } } hud.step(dt); }
  const s = act ? act.scene : home && home.s; if (!s) return null; if (!paused) { if (act) { act.step(dt); if (act.live && act.cue) hud.cue(act.G && act.G.over ? '' : act.cue() || ''); } else home.step(dt); if (act && side) aside(1); } if (s.clouds) s.clouds.rotation.y += dt * .002; return act ? act.scene : home && home.s;
}
function frame(t) { requestAnimationFrame(frame); pads(); hints(); for (const k in pad.b) if (pad.b[k]) { stir(); break; } const raw = (t - last) / 1000, dt = Math.min(.05, raw || .016); last = t; const s = tick(dt); if (s) { if (s.sky) s.sky.position.set(cam.position.x, 0, cam.position.z); draw(s, dt); } stats.step(!!(act && act.live && !paused && act.G && !act.G.over));
  /* a slow phone gets fewer pixels, never fewer jokes */ if (raw < .3) { frames++; slow += raw; if (frames >= 90) { const f = slow / frames; if (f > .027 && view.q > .55) { view.q *= .82; size(); } frames = 0; slow = 0; } } }
document.fonts.load('700 20px Fredoka').catch(() => { }).then(() => { size(); if (window.HG_TEST) window.HG_TEST({ letters, pads, hints, pad, awakeBy, title, cast, events, begin, tick, draw, EVENTS, SAVE, foes, set: r => run = r, act: () => act, home: () => home, finale, podium, result, table, games, CAST }); else { title(); requestAnimationFrame(frame); } });
addEventListener('resize', () => { if (home && home.mode === 'title' && document.getElementById('title')) title(); });
