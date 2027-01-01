/* The worlds for every game that has no world drawn specially for it (Pinball Catapult has: cata in th_*.js).
   theme.js puts the right one in now.w; the sky, hills and far buildings come from here (props.js valley, core.js stage), and make() below is the make of the event files: it repaints grass and wood, never people or animals.
   A world = { sky: [top, mid, low], dusk: [..], fog, grass, fields, hills, cloud, stars, sign, words, home(b) where the farm stands (about 26 x 16 m), mast(b) where the water tower stands, barn(b, w, d) extras on a barn, map(h, s, l) = new colour or null }.
   Keep them calm: the game must stand out, not the background. */
import { T, make as make0, mix, painted, TAU } from './geo.js';
import { now, worlds } from './theme.js';
import { CAST } from './people.js';
const S = Math.sin, C = Math.cos, H = Math.PI / 2, hsl = (h, s, l) => '#' + new T.Color().setHSL(h, s, Math.min(.97, Math.max(.03, l))).getHexString();
const green = (h, s) => h > .2 && h < .43 && s > .2 && s < .84, straw = (h, s, l) => h > .104 && h < .137 && s > .48 && s < .84 && l > .42 && l < .74, wood = (h, s, l) => h > .05 && h < .125 && s > .16 && s < .68 && l < .76 && l > .24, wall = (h, s, l) => (h < .06 || h > .97) && s > .25 && s < .72 && l < .56 && l > .12, red = (h, s, l) => (h < .03 || h > .96) && s > .45 && l > .25;
export const dome = (b, x, z, r, c, c2) => { b.tube([[0, r * 1.05, r * 1.05, x, z], [r * .3, r, r, x, z], [r * .62, r * .76, r * .76, x, z], [r * .86, r * .4, r * .4, x, z], [r * .94, .05, .05, x, z]], (i, k) => k % 2 ? c : c2, 14); b.box(x, 0, z + r * .98, r * .42, r * .46, .5, '#5a6490'); b.box(x, 0, z + r * 1.02, r * .3, r * .38, .5, '#8af4ff'); };
export const keep = (b, x, z, r, h, c, roof) => { b.tube([[0, r * 1.08, r * 1.08, x, z], [h, r, r, x, z], [h + .1, r * 1.2, r * 1.2, x, z], [h + 1, r * 1.2, r * 1.2, x, z]], (i, k) => i ? mix(c, '#ffffff', .25) : k % 2 ? c : mix(c, '#ffffff', .1), 10); b.tube([[h + 1, r * 1.3, r * 1.3, x, z], [h + 1 + r * 2.5, .08, .08, x, z]], (i, k) => k % 2 ? roof : mix(roof, '#ffffff', .15), 10); b.box(x, h * .6, z + r, .6, 1.3, .2, '#ffe27a'); };
export const block = (b, x, z, w, h, d, c, t, s, o) => { b.box(x, 0, z, w, h, d, c, { top: mix(c, '#ffffff', .1) }); for (const e of [-1, 1]) b.box(x + e * w / 2, 0, z + d / 2, .16, h, .16, t); b.box(x, h, z + d / 2, w, .16, .16, t); if (o) { b.box(x, h, z - d / 2, w, .16, .16, t); for (const e of [-1, 1]) b.box(x + e * w / 2, 0, z - d / 2, .16, h, .16, t); } for (let y = 2.4, j = 0; y < h - 1.6; y += 2, j++) for (let i = 0, n = Math.round(w / 1.7); i < n; i++) if ((i * 7 + j * 5 + s) % 3) for (const e of o ? [-1, 1] : [1]) b.box(x - w / 2 + (i + .5) * w / n, y, z + e * d / 2, .8, .8, .1, (i + j) % 4 ? '#ffd98a' : '#8af4ff'); };
/* shared pieces, same size as the farm's: bale(b, f, r, w) lies on its side, brick(b, f, col) is 1 x .42 x .48, fence(b, f, x0, z0, x1, z1, col, step) */
const over = m => c => m[c] || c, wheel = m => (b, f, ...a) => painted(over(m), () => f(b, ...a)), spots = (b, r, w, L, draw) => b.at(0, r, 0, q => { for (const s of [-1, 1]) for (const [a, k] of L) draw(q, s * (w / 2 + .01), Math.sin(a) * r * k, Math.cos(a) * r * k); });
const SP = {
  space: { bale(b, f, r = .75, w = 1.2) { wheel({ '#d9a93f': '#ffd34a', '#e8c25a': '#ffe07a', '#dfb64c': '#ffd34a', '#c9983a': '#ffd34a', '#e0b750': '#ffd34a' })(b, f, r, w); spots(b, r, w, [[.5, .6], [2, .45], [3.6, .65], [5, .5], [4.3, .1]], (q, x, y, z) => q.ball(x, y, z, .025, r * .15, r * .15, '#d8941f', 7)); },
    brick(b, f) { f(b, '#ffd34a'); for (const s of [-1, 1]) for (const [x, y, r] of [[-.36, .28, .07], [-.05, .13, .09], [.37, .24, .06]]) b.ball(x, y, s * .241, r, r, .012, '#d8941f', 7); },
    fence(b, f, x0, z0, x1, z1, col, step) { f(b, x0, z0, x1, z1, !col || col === '#f4efe2' ? '#eef2ff' : col, step); } },
  cyber: { bale(b, f, r = .75, w = 1.2) { wheel({ '#d9a93f': '#525a9c', '#e8c25a': '#ff5ac8', '#dfb64c': '#e03fae', '#c9983a': '#3af0ff', '#e0b750': '#3c4286' })(b, f, r, w); },
    brick(b, f) { f(b, '#dca05c'); for (const s of [-1, 1]) { b.box(0, .14, s * .242, 1, .07, .01, '#f6cf96'); b.box(.3, .24, s * .243, .18, .1, .01, '#ffffff'); } },
    fence(b, f, x0, z0, x1, z1, col, step) { f(b, x0, z0, x1, z1, !col || col === '#f4efe2' ? '#5ae4f0' : col, step); } },
  fantasy: { bale(b, f, r = .75, w = 1.2) { wheel({ '#d9a93f': '#e0a860', '#e8c25a': '#d8954c', '#dfb64c': '#cb873e', '#c9983a': '#e0a860', '#e0b750': '#e0a860' })(b, f, r, w); spots(b, r, w, [[.4, .6], [1.5, .3], [2.4, .68], [3.5, .5], [4.6, .66], [5.5, .35]], (q, x, y, z) => q.ball(x, y, z, .04, r * .11, r * .11, '#5a3018', 6)); },
    brick(b, f) { f(b, '#c8803e'); for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) b.ball(-.42 + i * .168, .39 - (i % 2) * .03, s * .24, .09, .06, .02, '#ffffff', 6); for (const [x, c] of [[-.36, '#d8344a'], [0, '#3fb86a'], [.36, '#3a6ae0']]) b.ball(x, .17, s * .243, .055, .055, .02, c, 6); } },
    fence(b, f, x0, z0, x1, z1, col, step) { f(b, x0, z0, x1, z1, !col || col === '#f4efe2' ? '#c0905a' : col, step); } },
};
/* these bring their own colours */ for (const w of Object.values(SP)) for (const k in w) { const f = w[k]; w[k] = (...a) => painted(c => c, () => f(...a)); }
worlds({
  space: {
    sky: ['#1c1060', '#5a3ac8', '#f0a0e0'], dusk: ['#0c0838', '#3a2496', '#c070d0'], fog: '#b48ae0', fogD: '#6a4ab0', grass: '#9a90e4', fields: ['#a9a0f0', '#8a80d4', '#b6aaf4', '#8076c8', '#a096e6'], hills: ['#8374d0', '#6a58bc', '#9a7ad8'], cloud: '#b49af0', stars: 1, sign: 'POSSUM\nCRATER', props: SP.space,
    map: (h, s, l) => green(h, s) ? hsl(.685, .5, .36 + l * .62) : wood(h, s, l) ? hsl(.63, .2, .3 + l * .72) : wall(h, s, l) ? hsl(.61, .36, .16 + l * .85) : null,
    home(b) { dome(b, 0, 0, 5.4, '#f4f7ff', '#ffd86a'); dome(b, 9.5, -3, 3.4, '#f4f7ff', '#ff9ad0'); b.at(0, 1.1, 0, q => q.cap([4, 0, -1], [7.5, 0, -3], 1, 1, '#dfe6fa', 9)); b.at(16, 0, -5, q => { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; q.cap([S(a) * 1.3, 2.4, C(a) * 1.3], [S(a) * 2.6, 0, C(a) * 2.6], .28, .2, '#e8463c', 5); } q.tube([[1.4, 1, 1], [3, 1.6, 1.6], [7.5, 1.7, 1.7], [10, 1.2, 1.2], [12, .1, .1]], (i, k) => i > 1 ? '#e8463c' : k % 2 ? '#ffffff' : '#e4eafc', 12); q.ball(0, 7, 1.5, .7, .7, .4, '#8af4ff', 10); }); },
    mast(b) { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; b.cap([S(a) * 3, 0, C(a) * 3], [S(a) * .8, 12, C(a) * .8], .2, .16, '#aab6d4', 6); } b.tube([[11.6, 1, 1], [12.2, 3.2, 3.2], [13, 3.5, 3.5], [16, 3.5, 3.5], [16.6, 2.6, 2.6], [17.8, .6, .6]], ['#8a94b8', '#dfe6fa', '#f4f7ff', '#8a5ae8', '#8a5ae8'], 16); b.cap([0, 17.6, 0], [0, 20.5, 0], .12, .06, '#dfe6fa', 5); b.ball(0, 20.6, 0, .4, .4, .4, '#ff5a6a', 7); },
    barn(b, w, d) { for (const e of [-1, 1]) { b.tube([[7.9, .9, .9, 0, e * d * .28], [8.6, .7, .7, 0, e * d * .28], [9, .2, .2, 0, e * d * .28]], '#8af4ff', 9); } b.cap([0, 8, 0], [0, 10.4, 0], .1, .05, '#dfe6fa', 5); b.ball(0, 10.5, 0, .28, .28, .28, '#ff5a6a', 7); },
    words: [[/POSSUM HOLLOW/g, 'POSSUM CRATER'], [/\bhay\b/g, 'cheese'], [/\bHAY\b/g, 'CHEESE'], [/\bBROWN\b/g, 'GRAY'], [/\bbrown rows\b/g, 'gray rows'], [/\bBARNYARD\b/g, 'SPACEYARD']],
  },
  cyber: {
    sky: ['#170d48', '#5a2496', '#ff78b8'], dusk: ['#0d0a30', '#3a1a78', '#d04a98'], fog: '#8a4aa8', fogD: '#4a2a80', grass: '#615cc4', fields: ['#5b56bc', '#524cae', '#6a64cc', '#4c48a4', '#625cc2'], hills: ['#423d98', '#353184', '#4e3c9c'], cloud: '#7a4ab8', stars: 1, sign: 'POSSUM\n3000', props: SP.cyber,
    map: (h, s, l) => green(h, s) ? hsl(.675, .42, .24 + l * .58) : wood(h, s, l) ? hsl(.7, .26, .24 + l * .58) : straw(h, s, l) ? hsl(.088, .6, l) : wall(h, s, l) && l < .4 ? hsl(.72, .42, .1 + l * .75) : red(h, s, l) ? hsl(.9, Math.min(1, s * 1.1), l * 1.04) : null,
    home(b) { block(b, 0, -2, 9, 13, 8, '#2c2a66', '#ff4ac0', 1); block(b, 9.5, -4, 7, 19, 7, '#26306e', '#3af0ff', 2); block(b, -8.4, -3, 6, 9, 7, '#3a2468', '#c8ff4a', 0); block(b, 16.4, -3, 5, 11, 6, '#2c2a66', '#ffb02f', 1); b.box(0, 3.4, 2.4, 5, 1.1, .5, '#ff4ac0'); },
    mast(b) { b.tube([[0, 2, 2], [2, 1.2, 1.2], [13, .7, .7]], '#3a3f78', 8); for (const y of [4, 7, 10]) b.tube([[y, 1.1, 1.1], [y + .2, 1.1, 1.1]], '#3af0ff', 10); b.box(0, 11.6, 0, 6.8, 4.6, 6.8, '#26306e'); for (const y of [11.6, 16]) b.box(0, y, 0, 7, .2, 7, '#ff4ac0'); b.cap([0, 16, 0], [0, 21, 0], .14, .05, '#8a94d0', 5); b.ball(0, 21, 0, .35, .35, .35, '#ff4a6a', 7); },
    barn(b, w, d) { const z = d / 2 + .3, p = [[-w / 2, 0], [-w / 2, 4.6], [-w * .36, 6.6], [0, 8], [w * .36, 6.6], [w / 2, 4.6], [w / 2, 0]]; for (let i = 0; i < 6; i++) b.cap([...p[i], z], [...p[i + 1], z], .07, .07, i % 2 ? '#3af0ff' : '#ff4ac0', 4); },
    words: [[/POSSUM HOLLOW/g, 'POSSUM 3000'], [/\bhay\b/g, 'boxes'], [/\bHAY\b/g, 'BOXES'], [/\bBROWN\b/g, 'PALE'], [/\bbrown rows\b/g, 'pale rows'], [/\bBARNYARD\b/g, 'CYBERYARD']],
  },
  fantasy: {
    sky: ['#3a62e0', '#9ac0ff', '#ffe6d8'], dusk: ['#2a1c78', '#a050c0', '#ffb47a'], fog: '#dcd8f8', fogD: '#b070b0', grass: '#5cc47a', fields: ['#7ad48a', '#62bc8c', '#a0dc8a', '#b49ae8', '#58b480'], hills: ['#58b084', '#6a9ac0', '#a8a4e4'], cloud: '#ffffff', stars: 0, sign: 'POSSUM\nKINGDOM',
    /* toadstools, but small ones */ props: { ...SP.fantasy, tree: (b, f, o = {}) => b.at(0, 0, 0, q => now.t.props.tree(q, f, o), 0, 0, 0, o.seed === 4 ? .6 : 1) },
    map: (h, s, l) => green(h, s) ? hsl(.385, Math.min(.62, s * 1.05), l * 1.03) : wood(h, s, l) ? hsl(h * .93, Math.min(.5, s * .92), l) : straw(h, s, l) ? hsl(.078, .56, l * .84) : wall(h, s, l) ? hsl(.66, .17, .14 + l * .95) : null,
    home(b) { const c = '#c4cce4'; b.box(0, 0, -1, 15, 5.4, 6, c); for (let i = 0; i < 9; i++) b.box(-6.6 + i * 1.65, 5.4, 1.7, .9, .9, .6, '#dfe4f4'); keep(b, -7.6, 0, 1.9, 8, c, '#3a6ae0'); keep(b, 7.6, 0, 1.9, 8, c, '#3a6ae0'); keep(b, 0, -3, 2.3, 12, '#d4daf0', '#d8344a'); b.box(0, 0, 2.1, 2.6, 3.4, .2, '#64401f'); },
    mast(b) { keep(b, 0, 0, 2.6, 12.6, '#a8b0cc', '#8a5ae8'); for (let i = 0; i < 14; i++) { const a = i * .5; b.ball(S(a) * 2.7, .6 + i * .7, C(a) * 2.7, .5, .4, .3, i % 3 ? '#4aa84a' : '#6ad05a', 6); } },
    barn(b, w, d) { for (const e of [-1, 1]) { b.cap([e * w * .36, 6.5, d / 2], [e * w * .36, 9, d / 2], .08, .05, '#ffcf3a', 5); b.slab([[e * w * .36, 9], [e * w * .36 + 1.3, 8.6], [e * w * .36, 8.2]], d / 2 - .03, d / 2 + .03, e > 0 ? '#3a6ae0' : '#ffcf3a'); } },
    words: [[/POSSUM HOLLOW/g, 'POSSUM KINGDOM'], [/\bhay\b/g, 'gingerbread'], [/\bHAY\b/g, 'GINGERBREAD'], [/\bBARNYARD\b/g, 'ROYAL']],
  },
});
const skin = new Set(CAST.map(c => c.skin && c.skin.toLowerCase())).add('#6fdc6a').add('#ff5a4a') /* banjo strings: same colours as their buttons */, seen = new Map(), col = new T.Color(), O = {};
const dye = c => { const w = now.w, k = w.sky[0] + c; let r = seen.get(k); if (r) return r; col.set(c); const x = '#' + col.getHexString(); if (skin.has(x)) r = c; else { col.getHSL(O); r = w.map(O.h, O.s, O.l) || c; } if (seen.size > 4000) seen.clear(); seen.set(k, r); return r; };
export const make = (fn, o) => now.w ? make0(b => painted(dye, () => fn(b)), o) : make0(fn, o);
