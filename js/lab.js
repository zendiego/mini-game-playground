/* The stats screens: every game in a list, and one sheet per game with numbers, to-do list and improvements. */
import { stats, sum, blank, world } from './stats.js';
import { NOTES } from './notes.js';
import { screen, esc } from './ui.js';
const pc = v => v == null ? '-' : Math.round(v * 100) + '%', hm = m => m < 1 ? (m ? '<1' : '0') + ' MIN' : m < 100 ? Math.round(m) + ' MIN' : (m / 60).toFixed(1) + ' H', ss = s => s == null ? '-' : s < 90 ? Math.round(s) + ' S' : Math.floor(s / 60) + ':' + String(Math.round(s) % 60).padStart(2, '0');
const COLS = [['score', 'SCORE', q => q.score == null ? '-' : q.score], ['again', 'AGAIN', q => pc(q.again)], ['fin', 'FINISHED', q => pc(q.fin)], ['like', 'THUMBS', q => q.votes ? pc(q.like) : '-'], ['min', 'PLAYED', q => q.rounds ? hm(q.min) : '-'], ['rounds', 'ROUNDS', q => q.rounds || '-']];
let by = 'score', who = 'mine', W = {}, top = 0, job = 0;
/* whose: this device, everybody, everybody but the maker */
const WHO = [['mine', 'THIS DEVICE'], ['all', 'EVERYBODY'], ['others', 'OTHER PEOPLE']];
const of = id => sum(who === 'mine' ? stats.mine(id) : (W[who] || {})[id] || blank());
export function lab(EV, go) {
  const me = ++job, L = EV.map(e => ({ e, q: of(e.id) })).sort((a, b) => (b.q[by] ?? -1) - (a.q[by] ?? -1) || b.q.rounds - a.q.rounds), T = L.reduce((t, { q }) => [t[0] + q.rounds, t[1] + q.min], [0, 0]), need = who !== 'mine' && !W[who];
  screen(`<div class="scr shade" id="lab"><h2>HOW GOOD IS IT?</h2>${stats.online() ? `<div class="lv">${WHO.map(([k, l]) => `<button class="alt${k === who ? ' on' : ''}" data-k="w:${k}" data-s="tick">${l}</button>`).join('')}</div>` : ''}<div class="lbh"><span>${need ? 'FETCHING ...' : `${T[0]} ROUNDS, ${hm(T[1])}`}</span>${COLS.map(([k, l]) => `<button class="c_${k}${k === by ? ' on' : ''}" data-k="s:${k}" data-s="tick">${l}</button>`).join('')}</div><div id="lbl">${L.map(({ e, q }, i) => `<button class="lbr" data-k="g:${e.id}" ${i ? '' : 'data-first'}><img src="img/e_${e.id}.webp" alt="" loading="lazy"><strong>${e.name}</strong>${COLS.map(([k, , f]) => `<span class="c_${k}">${f(q)}</span>`).join('')}</button>`).join('')}</div><p class="lbn">SCORE: PLAYED AGAIN RIGHT AWAY COUNTS MOST, THEN FINISHED, THUMBS, CAME BACK ANOTHER DAY. FROM 5 ROUNDS ON.</p><div class="row"><button class="alt" data-k="back" data-s="back">BACK</button><button class="alt" data-k="copy">COPY STATS</button>${stats.online() ? `<button class="alt" data-k="share">SHARE MY PLAYS: ${stats.share ? 'ON' : 'OFF'}</button>` : ''}</div></div>`, (k, b) => {
    if (k === 'hover') return; top = document.getElementById('lbl').scrollTop; const [a, v] = k.split(':');
    if (a === 'back') { job++; top = 0; return go.back(); } if (a === 's') { by = v; top = 0; return lab(EV, go); } if (a === 'w') { who = v; top = 0; return lab(EV, go); } if (a === 'share') { stats.share = !stats.share; return lab(EV, go); } if (a === 'g') return sheet(EV, EV.find(e => e.id === v), go);
    if (a === 'copy') { const ok = () => { b.textContent = 'COPIED'; }, no = () => { b.textContent = 'COPY FAILED'; }; try { navigator.clipboard.writeText(stats.text()).then(ok, no); } catch (e) { no(); } } });
  document.getElementById('lbl').scrollTop = top;
  if (need) world(who).then(o => { W[who] = o || {}; }, () => { W[who] = {}; }).then(() => { if (me === job && document.getElementById('lab')) lab(EV, go); setTimeout(() => { W = {}; }, 6e5); });
}
function sheet(EV, e, go) {
  job++; const q = of(e.id), N = NOTES[e.id] || {}, TL = [['PLAYED AGAIN', pc(q.again)], ['FINISHED', pc(q.fin)], ['STOPPED HALFWAY', pc(q.halfway)], ['THUMBS UP', q.votes ? `${pc(q.like)} OF ${q.votes}` : '-'], who === 'mine' ? ['DAYS PLAYED', q.days || '-'] : ['CAME BACK', pc(q.back)], ['TIME TO FINISH', ss(q.time)], ['TIME PER ROUND', ss(q.per)], ['TOTAL', q.rounds ? hm(q.min) : '-'], ['ROUNDS', q.rounds || '-'], ['FIRST PLACE', pc(q.win)], ['READ RULES, LEFT', pc(q.skip)]];
  const list = (L, f, no) => L && L.length ? `<ul>${L.map(f).join('')}</ul>` : `<p>${no}</p>`;
  screen(`<div class="scr shade" id="lbs"><h2>${e.name}</h2><div class="lbw"><div class="lbt"><div class="lbg"><b>${q.score == null ? '-' : q.score}</b><small>${q.score == null ? `SCORE AFTER ${5 - q.rounds} MORE ROUND${q.rounds === 4 ? '' : 'S'}` : 'SCORE OUT OF 100'}</small></div>${TL.map(([l, v]) => `<div><b>${v}</b><small>${l}</small></div>`).join('')}</div><div class="lbo"><h3>TO DO</h3>${list(N.todo, t => `<li>${esc(t)}</li>`, 'Nothing yet.')}<h3>IMPROVED</h3>${list(N.done, ([d, t]) => `<li><i>${d}</i> ${esc(t)}</li>`, 'Nothing yet.')}</div></div><div class="row"><button class="alt" data-k="back" data-s="back">BACK</button><button data-k="play" data-first>PLAY</button></div></div>`, k => { if (k === 'back') lab(EV, go); if (k === 'play') go.play(e); });
}
/* two thumbs on the result card */
const TH = d => `<svg viewBox="0 0 24 24" ${d < 0 ? 'style="transform:rotate(180deg)"' : ''}><path fill="currentColor" d="M2 10h4v11H2zM8 10l5-8c1.700 0 2.600 1.300 2.200 2.900L14.300 9H20c1.500 0 2.400 1.300 2 2.700l-2.200 7.600c-.3 1-1.200 1.700-2.200 1.700H8z"/></svg>`;
export const thumbs = id => `<div class="thb"><span>GOOD GAME?</span><button class="alt" data-k="th:1" data-s="tick" aria-label="Thumbs up">${TH(1)}</button><button class="alt" data-k="th:-1" data-s="tick" aria-label="Thumbs down">${TH(-1)}</button></div>`;
export const thumbed = (k, b) => { if (!/^th:/.test(k)) return false; stats.thumb(+k.slice(3)); b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); return true; };
