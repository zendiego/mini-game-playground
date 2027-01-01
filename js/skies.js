/* THE SKY ABOVE THE FARM (ev_cata.js, pinball mode): what hangs up there, how it looks, and where it hangs in each level. No rules in here, those are SKY in ev_cata.js.
   deck = an upper level on balloons: solid from above, open from below, with a hay bale at its right end. The rest only answers, it never stops a flight:
   cow = a cow under balloons, a bumper with a kick; pan = a skillet that gives the pinball more time; ufo = a flying hubcap that beams him up and shoots him down hard; drop = something heavy under two balloons, bump by bump they pop and it comes down on the farm; tin = the six pie tins that spell YEEHAW. */
import { T, make, mix, TAU } from './geo.js';
import { inked } from './ink.js';
import { cow } from './props.js'; import { own } from './theme.js';
/* another world: cata.sky = { balloon(b, colour, h), deck(b, w, th, n), bale(b), plate: [rim, face, letter, lit rim, lit face, lit letter], pan, ufo } draws the same things in the same places */
const Q = () => own('cata').sky || {};

const ink = m => { const q = inked(m.geometry, .05); m.add(new T.Mesh(q.geometry, q.material)); m.castShadow = true; return m; };
const BAL = ['#e8463c', '#ffd23f', '#4db8ff', '#7ac74f', '#ff8fc0'];
/* a bunch of balloons on strings, knot at y = 0 */
export const balloon = (col, h = 1.5) => ink(make(Q().balloon ? b => Q().balloon(b, col, h) : b => { b.cap([0, 0, 0], [0, h, 0], .018, .018, '#fff6dc', 4); b.ball(0, h + .5, 0, .46, .56, .46, (i, k) => k === 1 ? mix(col, '#ffffff', .55) : col, 10); b.tube([[h - .14, .1, .1], [h - .02, .03, .03]], mix(col, '#141a3c', .25), 6); }));
const GL = { Y: [[-1, 1, 0, .1], [1, 1, 0, .1], [0, .1, 0, -1]], E: [[-.7, 1, -.7, -1], [-.7, 1, .8, 1], [-.7, 0, .55, 0], [-.7, -1, .8, -1]], H: [[-.8, 1, -.8, -1], [.8, 1, .8, -1], [-.8, 0, .8, 0]], A: [[-.9, -1, 0, 1], [0, 1, .9, -1], [-.5, -.3, .5, -.3]], W: [[-1, 1, -.5, -1], [-.5, -1, 0, .4], [0, .4, .5, -1], [.5, -1, 1, 1]] };
const plate = (ch, rim, face, txt) => ink(make(b => { b.at(0, 0, 0, q => { q.tube([[-.1, .5, .5], [.02, .68, .68], [.08, .7, .7], [.1, .66, .66]], (i, k) => i ? rim : mix(rim, '#141a3c', .3), 18); q.disc(0, .105, 0, .54, face, 18); }, 0, Math.PI / 2); for (const [a, c, d, e] of GL[ch]) b.cap([a * .3, c * .33, .12], [d * .3, e * .33, .12], .075, .075, txt, 6); }));
export const tin = ch => { const L = Q().plate || ['#aeb8cc', '#7f8aa6', '#eef2fb', '#ffb52e', '#ffe14a', '#c4301f'], g = new T.Group(), a = plate(ch, L[0], L[1], L[2]), c = plate(ch, L[3], L[4], L[5]); c.visible = false; g.add(a, c); g.lit = v => { a.visible = !v; c.visible = !!v; }; return g; };
export const bessie = () => { const g = new T.Group(), c = cow(); if (own('cata').wear) own('cata').wear('cow', c, 0); c.root.rotation.y = Math.PI / 2; c.root.scale.setScalar(.86); c.root.position.y = -1; g.add(c.root); const M = []; c.root.traverse(m => { if (m.isMesh && !m.material.transparent && m.geometry.attributes.normal && m.geometry.attributes.position.count) M.push(m); }); M.forEach(ink); g.legs = c.legs; [[-.5, 0], [0, 1], [.5, 2]].forEach(([x, i]) => { const q = balloon(BAL[i], 1.1 + (i === 1 ? .4 : 0)); q.position.set(x * .5, .25, 0); q.rotation.z = -x * .7; g.add(q); }); g.add(make(b => b.at(0, .02, 0, q => q.tube([[-.08, .42, .42], [.08, .42, .42]], '#e8463c', 12), 0, 0, Math.PI / 2))); return g; };
export const pan = () => { const g = new T.Group(); g.add(ink(make(b => { b.at(0, 0, 0, q => { q.tube([[-.16, .7, .7], [.14, .86, .86], [.16, .78, .78], [-.06, .66, .66]], ['#22262f', '#5a6478', '#3a4150'], 18); q.disc(0, -.05, 0, .66, '#4a5264', 18); }, 0, Math.PI / 2); b.cap([.8, .12, 0], [1.55, .3, 0], .1, .13, '#8a5f33', 7); b.ball(-.08, .02, .04, .42, .36, .05, '#ffffff', 12); b.ball(-.02, .04, .1, .17, .17, .08, '#ffc21f', 10); }))); const q = balloon('#ff8fc0', .8); q.position.y = .7; g.add(q); return g; };
export const ufo = () => { const g = new T.Group(); g.add(ink(make(b => { b.tube([[-.34, .35, .3], [-.24, .8, .6], [-.02, 1.28, .9], [.08, 1.28, .9], [.26, .66, .5]], ['#6a7690', '#98a5be', '#dfe6f2', '#b8c4d8'], 18); b.ball(0, .28, 0, .56, .5, .44, '#8ff0d0', 12); b.ball(0, .36, .22, .22, .26, .2, '#7ac74f', 8); for (const s of [-1, 1]) b.ball(s * .09, .42, .42, .07, .1, .04, '#141a3c', 6); b.box(0, .62, .1, .62, .05, .5, '#e0b04a'); b.tube([[.66, .2, .2], [.9, .15, .15]], '#e0b04a', 8); for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 2.4; b.ball(Math.sin(a) * 1.22, .03, Math.cos(a) * .88, .09, .09, .09, i % 2 ? '#ffd23f' : '#ff5a4a', 6); } })));
  const c = new T.Mesh(new T.CylinderGeometry(.5, 1.35, 3, 14, 1, true), new T.MeshBasicMaterial({ color: '#9dffb0', transparent: true, opacity: .42, side: T.DoubleSide, depthWrite: false })); c.position.y = -1.75; c.visible = false; g.add(c); g.beam = c; return g; };
/* the heavy one: his load hangs below the knot, draw it with WHAT[k] */
export const sling = h => { const g = new T.Group(); g.bal = [-1, 1].map(s => { const q = balloon(s < 0 ? '#e8463c' : '#4db8ff', 1.1); q.position.set(s * .3, h / 2, 0); q.rotation.z = -s * .28; g.add(q); return q; }); return g; };
export const deck = (w, th) => { const g = new T.Group(); g.add(ink(make(b => { const n = Math.round(w / .55); if (Q().deck) return Q().deck(b, w, th, n); b.box(0, -th / 2, 0, w, th * .6, 1.9, '#8a5f33'); for (let i = 0; i < n; i++) b.box(-w / 2 + (i + .5) * w / n, th * .1, 0, w / n - .03, th * .4, 2, i % 2 ? '#d9a45f' : '#c98a4a'); for (const x of [-w / 2 + .25, w / 2 - .25]) b.box(x, -th / 2 - .1, 0, .2, .12, 2.02, '#5a3d22'); b.box(0, -th * .5, .97, w, th * .5, .05, '#e8463c'); for (let i = 0; i < n; i++) b.box(-w / 2 + (i + .5) * w / n, -th * .32, 1, .14, .08, .03, '#fff6dc'); })));
  for (const s of [-1, 1]) for (const k of [0, 1]) { const q = balloon(BAL[(s > 0 ? 2 : 0) + k], 2 + k * .5); q.position.set(s * (w / 2 - .25 - k * .12), th / 2, -.85); q.rotation.z = -s * (.02 + k * .14); g.add(q); } return g; };
export const bale = () => ink(make(Q().bale || (b => { b.box(0, -.5, 0, .7, 1, 1.5, '#e6c04e', { top: '#f3d873' }); for (const y of [-.2, .2]) b.box(0, y, 0, .73, .06, 1.53, '#b4552a'); })));

/* WHERE: w = the scarecrows that stand on the lowest deck [kind, where on it from -1 to 1]; every one gives the level another turn (perch). d = decks [x, width, how much higher than the first one may hang], i = what hangs there [kind, x, height], c = the curve of the six tins. x from the middle of the farm (-7.5 to 7.5), heights from the lowest deck up (0 to 5). The decks are on the right: a shot for the farm passes left of them and under them, one that is too long lands up there */
const CURVE = { arch: u => 1 + 3.4 * Math.sin(u * Math.PI), rise: u => .5 + u * 4, fall: u => 4.4 - u * 3.4, wave: u => 2.6 + 1.7 * Math.sin(u * TAU), bowl: u => 4.3 - 3 * Math.sin(u * Math.PI), top: () => 4.5, zig: (u, i) => i % 2 ? 4.2 : 1.6, hill: u => 1.4 + 3 * Math.sin(u * Math.PI * 1.5) ** 2 };
const A = [[4.6, 5.2, 0]], A2 = [[5, 4.4, 0]], B2 = [[2.6, 3.8, 0], [6.3, 3.2, 3.1]], C2 = [[5.6, 4, 0], [1.6, 3.2, 3.2]];
export const SKIES = [
  { d: A, c: 'arch', i: [['cow', -3.4, 1.2]] },
  { d: A, w: [['wee', .2]], c: 'rise', i: [['pan', -6, 2.6], ['drop', -2.2, 3.4, 'piano']] },
  { d: [[3.9, 3.8, 0]], w: [['crow', .2]], c: 'top', i: [['ufo', -3.6, 1.6], ['cow', .6, 2] ] },
  { d: A, w: [['wee', -.1], ['wee', .4]], c: 'wave', i: [['drop', -4.6, 1, 'tank'], ['pan', -.6, 1.4]] },
  { d: B2, w: [['wee', .2]], c: 'fall', i: [['cow', -6, 1], ['drop', -2.4, .9, 'piano']] },
  { d: A, w: [['crow', .2]], c: 'bowl', i: [['ufo', -5.6, 1.2], ['drop', -.6, 3.8, 'bell']] },
  { d: A2, w: [['wee', .2]], c: 'zig', i: [['cow', -4.6, 2.9], ['pan', 0, 2.8]] },
  { d: [[0, 3.2, 0], [6.3, 3.2, 3.1]], w: [['wee', .1]], c: 'arch', i: [['ufo', -2.6, 1.5], ['cow', -6.4, 3.6]] },
  { d: A, w: [['wee', -.1], ['crow', .4]], c: 'hill', i: [['drop', -5.8, 2.8, 'piano'], ['drop', -2.2, 2.8, 'tank']] },
  { d: B2, w: [['wee', .2]], c: 'rise', i: [['cow', -5.4, 3.4], ['ufo', -5, .8]] },
  { d: A, w: [['wee', .2]], c: 'wave', i: [['drop', -3.4, 1.2, 'bell'], ['ufo', .2, 3.6]] },
  { d: B2, w: [['wee', .2]], c: 'top', i: [['drop', -4, 2, 'piano'], ['pan', -1, 2.4]] },
  { d: [[4.6, 3.6, 0], [1, 3.2, 3.2]], w: [['wee', .2]], c: 'fall', i: [['pan', -5.6, 1.2], ['drop', -2.2, 1, 'tank']] },
  { d: B2, w: [['wee', .2]], c: 'bowl', i: [['cow', -3, 3.8], ['ufo', -6.4, 1.2]] },
  { d: A2, w: [['hulk', .2]], c: 'zig', i: [['ufo', -.8, 2.9], ['drop', -4.4, 2.8, 'piano']] },
];
export const perch = n => (SKIES[n % SKIES.length].w || []).length;
const R = { cow: 1.05, pan: .86, ufo: 1.15, drop: 1.05 };
/* → { decks: [{ x, y, w }], things: [{ k, x, y, r, what, ch }] }, y of a deck = its floor; base = how high the lowest deck has to hang here; over(x0, x1) = how high the farm reaches there */
/* lane(x, y, r) = true where nothing may hang: the way of a good shot */ export const sky = (n, over, left = 0, lane = null) => { const q = SKIES[n % SKIES.length], decks = [], things = []; let base = 7;
  for (const [x1, w, up] of q.d) { const x = x1 - left; const y = Math.max(7 + up, over(x - w / 2 - .6, x + w / 2 + .6) + 1.8 + up); decks.push({ x, y, w }); } base = Math.min(...decks.map(d => d.y)) + .4; const top = base + 5;
  /* out of each other's way, and the decks' */ const free = (x, y, r) => !(lane && lane(x, y, r)) && y - r > over(x - r, x + r) + .5 && decks.every(d => Math.abs(x - d.x) > d.w / 2 + r + .2 || y - r > d.y + 1.7 || y + r < d.y - .5) && things.every(o => Math.hypot(o.x - x, o.y - y) > o.r + r + .35 && !(o.k !== 'tin' && Math.abs(o.x - x) < 1 + r && y > o.y && y - o.y < (o.k === 'ufo' ? 1.6 : 2.5) + r) /* their balloons */ ) && decks.every(d => [-1, 1].every(s => Math.abs(x - d.x - s * (d.w / 2 - .3)) > .7 + r || y < d.y || y > d.y + 3.4 + r)), put = (k, x, y, r, ex) => { /* the free place nearest to where it was meant to hang */ let b = null, m = 1e9; for (const up of [.8, 3]) if (!b) for (let Y = base + .2; Y <= top + up; Y += .35) for (let X = -7.3; X <= 7.31; X += .5) { const d = Math.hypot(X - x, (Y - y) * 1.2); if (d < m && free(X, Y, r)) { m = d; b = [X, Y]; } } if (!b) { if (k !== 'tin') return; /* no room for it in this level */ b = [x, y]; } things.push({ k, x: b[0], y: b[1], r, ...ex }); };
  for (const [k, x, y, what] of q.i) put(k, x, base + y, R[k], { what }); [...'YEEHAW'].forEach((ch, i) => { const u = i / 5; put('tin', -6.6 + u * 13.2, base + CURVE[q.c](u, i), .7, { ch }); });
  return { decks, things, crows: q.w || [], top: Math.max(top + 1.6, ...things.map(o => o.y + o.r + .6), ...decks.map(d => d.y + 3)) }; };
