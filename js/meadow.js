/* THE COUNTRY AROUND THE PINBALL CATAPULT, calm on purpose (the user, 2027-01-01: "toned down and minimalistic with just the hills of the country side and some cattle and horses in the fields, no people as such but a couple barns, fields and such and allow the level to be seen clearly"). It replaces the party of fairs.js (stands, band, balloons, fireworks), which is on the bench.
   meadow(s, { sfx }) → { set(level, X = where the target is), step(dt, o), hit, cheer(n, x), groan, launch, win }, the same calls as the old fair.
   Rules: pale and soft colours, all of them lighter or duller than anything you can hit; nothing with an outline; nothing closer than 24 m behind the farm; the middle behind the farm stays empty grass and sky; no people; only the animals move, and slowly. Every world (theme.js) has the same few things in its own shapes. */
import { T, make, clamp, mix, TAU, dice, GLOW } from './geo.js'; import { now, own } from './theme.js';
import * as P from './props.js';
const S = Math.sin, C = Math.cos;
/* top, low = the sky; g = grass; f = the fields in it; h = the three rows of hills, near to far; hemi, sun = the light */
const SKY = {
  farm: [
    { top: '#8cc3e6', low: '#eaf3ea', g: '#a6cc82', f: ['#b8d694', '#98c077', '#d9d49c'], h: ['#98c18a', '#a9c9ab', '#c0d6d2'] },
    { top: '#86bde4', low: '#f2f3e2', g: '#aecd7e', f: ['#c6d98e', '#9dc074', '#e0d596'], h: ['#9fc284', '#b0c8a4', '#c6d6cc'] },
    { top: '#9ec3dc', low: '#f8e9cd', g: '#bac983', f: ['#cdd594', '#a9ba77', '#e2cf92'], h: ['#b0c088', '#bdc5a0', '#d0cfbe'] },
    { top: '#93bfd9', low: '#f4eed8', g: '#cdc98b', f: ['#ddd59c', '#b9bb7c', '#e6d08c'], h: ['#b6bf8a', '#bfc6a6', '#ced2c4'] }],
  space: [
    { top: '#4a427e', low: '#a99fd2', g: '#9a92c4', f: ['#a59dce', '#8f87b9', '#a8a4d8'], h: ['#8c84b8', '#9a92c6', '#a8a0d0'] },
    { top: '#3e5480', low: '#9fc0cf', g: '#8fb0ba', f: ['#9cbac2', '#84a5b0', '#a4c4c8'], h: ['#82a2b0', '#90b0bd', '#9dbcc8'] }],
  cyber: [
    { top: '#2c2657', low: '#8a6ca8', g: '#5d5990', f: ['#676399', '#545086', '#6a6ca4'], h: ['#565188', '#625a94', '#7262a0'] },
    { top: '#213659', low: '#6d93ae', g: '#4f6a8c', f: ['#587496', '#476183', '#5c7c9c'], h: ['#48648a', '#557396', '#6484a2'] }],
  fantasy: [
    { top: '#94b6ea', low: '#f6e9ee', g: '#9ccfa4', f: ['#acd8ae', '#8cc298', '#d4cfea'], h: ['#8fc4a4', '#a2c0c6', '#bcc2e2'] },
    { top: '#a9a8e6', low: '#fbeadb', g: '#a6cca0', f: ['#b8d6a8', '#96bf94', '#e6d4dc'], h: ['#9dc2a0', '#b2bcc6', '#cbbfde'] }],
};
/* the two far buildings of each world, and what stands on its skyline */
const red = '#b9766a', roof = '#8f97a2', wall = '#d8d2c0';
const barn = (b, w, h, c) => { const k = w / 2; b.slab([[-k, 0], [-k, h], [-k * .7, h * 1.45], [0, h * 1.75], [k * .7, h * 1.45], [k, h], [k, 0]], -w * .7, w * .7, c, mix(c, '#ffffff', .1)); const e = [[-k * 1.07, h * .92], [-k * .72, h * 1.5], [0, h * 1.82], [k * .72, h * 1.5], [k * 1.07, h * .92]]; for (let i = 0; i < 4; i++) b.slab([e[i], e[i + 1], [e[i + 1][0], e[i + 1][1] + h * .07], [e[i][0], e[i][1] + h * .07]], -w * .74, w * .74, roof); b.box(0, 0, w * .7 + .05, w * .36, h * .78, .1, mix(c, '#ffffff', .35)); b.box(0, 0, w * .7 + .1, w * .3, h * .72, .1, mix(c, '#3a2a28', .18)); b.box(0, h * 1.02, w * .7 + .05, w * .13, h * .3, .1, mix(c, '#ffffff', .35)); };
const silo = (b, r, h) => { b.tube([[0, r, r], [h, r, r], [h + r * .5, r * .75, r * .75], [h + r * .8, .1, .1]], (i, k) => i ? '#aeb5bd' : k % 2 ? '#cdd2d4' : '#d6dadb', 14); };
const dome = (b, r, c) => { b.tube([[0, r * 1.05, r * 1.05], [r * .3, r, r], [r * .62, r * .76, r * .76], [r * .86, r * .4, r * .4], [r * .94, .05, .05]], (i, k) => k % 2 ? c : mix(c, '#ffffff', .12), 14); b.box(0, 0, r * .98, r * .42, r * .46, .5, mix(c, '#3a3a6a', .4)); };
const keep = (b, x, r, h, c, t) => { b.tube([[0, r, r, x, 0], [h, r * .94, r * .94, x, 0], [h + .1, r * 1.15, r * 1.15, x, 0], [h + 1, r * 1.15, r * 1.15, x, 0]], c, 10); b.tube([[h + 1, r * 1.25, r * 1.25, x, 0], [h + 1 + r * 2.3, .08, .08, x, 0]], t, 10); };
const HOMES = {
  farm: [b => { barn(b, 11, 5.6, red); b.at(9.4, 0, -2, q => silo(q, 2, 10)); }, b => barn(b, 9, 4.8, wall)],
  space: [b => { dome(b, 6, '#c9c6e0'); b.at(9.5, 0, -2, q => dome(q, 3.6, '#bdb9dc')); }, b => { dome(b, 4.4, '#c9c6e0'); b.cap([6.5, 0, 0], [6.5, 8, 0], .2, .12, '#b6b2d6', 6); b.at(6.5, 8, .4, q => q.tube([[0, .3, .3], [.9, 2.2, 2.2]], '#c9c6e0', 12), 0, 1); }],
  cyber: [b => { barn(b, 11, 5.6, '#5f5a96'); for (const s of [-1, 1]) b.cap([s * 5.7, .2, 7.9], [s * 5.7, 5.4, 7.9], .12, .12, '#a98ad0', 5); }, b => { barn(b, 9, 4.8, '#55608f'); b.cap([0, 8.6, 0], [0, 13, 0], .12, .06, '#8f8cc0', 5); }],
  fantasy: [b => { b.box(0, 0, 0, 13, 4.6, 5, '#c6cad8'); keep(b, -6.6, 1.9, 7.4, '#cdd1de', '#8fa3cc'); keep(b, 6.6, 1.9, 7.4, '#cdd1de', '#8fa3cc'); keep(b, 0, 2.3, 10.4, '#d3d6e2', '#c79aa6'); }, b => { b.tube([[0, 2.6, 2.6], [3.6, 2.3, 2.3]], '#ddd6c8', 12); b.tube([[3.4, 4.2, 4.2], [4.6, 3.8, 3.8], [6.4, 2, 2], [7.2, .2, .2]], '#c79aa6', 14); b.box(0, 0, 2.4, 1.3, 2.2, .4, '#a58f7c'); }],
};
/* who grazes: [kind, x from the middle of the farm, z, size, which way, coat, mane or spots]. Nobody right behind the farm */
const COAT = { farm: ['#8a7866', '#efe9da', '#b59070', '#86705c'], space: ['#8f88b8', '#dcd8ee', '#b4aedb', '#8a82b4'], cyber: ['#5b5c94', '#aab0d6', '#8084bc', '#a98ad0'], fantasy: ['#a9998c', '#f1ebe2', '#ece8ee', '#c3a5d2'] };
const HERD = [['cow', -19, -27, 1.35, 1], ['cow', -14.6, -33, 1.35, -1], ['cow', -24, -36, 1.35, 1], ['horse', 15.5, -30, 1.4, -1], ['horse', 20, -35, 1.4, 1], ['cow', 27, -30, 1.35, -1], ['horse', -34, -31, 1.4, 1], ['cow', 11.5, -46, 1.35, 1]];

export function meadow(s, { sfx }) {
  const id = now.t ? now.t.id : 'farm', K = SKY[id] || SKY.farm, H9 = HOMES[id] || HOMES.farm, co = COAT[id] || COAT.farm, land = s.land, r = dice(23), c = new T.Color(), hx = q => new T.Color(q);
  land.hills.visible = false; land.wood.forEach(m => { m.visible = false; }); s.clouds.material = GLOW.clone(); s.clouds.material.transparent = true; s.clouds.material.opacity = id === 'farm' || id === 'fantasy' ? .55 : .16;
  const flat = o => new T.MeshBasicMaterial({ fog: false, side: T.DoubleSide, ...o }), lit = () => new T.MeshLambertMaterial({ side: T.DoubleSide });
  /* three long, soft rows of hills, each paler than the one before it */ const hills = [[-120, 11, 5, .021, 0], [-210, 27, 9, .0125, 2.1], [-340, 56, 16, .0078, 4.4]].map(([z, h, a, f, ph], i) => { const p = [], y = x => h + S(x * f + ph) * a + S(x * f * 2.3 + ph * 3) * a * .42; for (let x = -620; x < 720; x += 7) { const u = y(x), v = y(x + 7); p.push(x, -3, z, x + 7, -3, z, x + 7, v, z, x, -3, z, x + 7, v, z, x, u, z); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.Mesh(g, flat()); m.frustumCulled = false; s.add(m); return m; });
  /* the fields: wide flat stripes of another green, far behind the farm, with a rail fence or two */ const fields = [[-95, -47, 78, 13, 0], [-4, -78, 130, 15, 1], [70, -52, 84, 12, 2], [120, -92, 110, 14, 0], [-60, -96, 90, 12, 2]].map(([x, z, w, d, k]) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), lit()); m.rotation.x = -Math.PI / 2; m.position.set(x + 30, .02 + k * .01, z); m.receiveShadow = false; s.add(m); return { m, k }; });
  const rail = mix(K[0].g, id === 'cyber' ? '#a8a4d0' : '#ffffff', .55), pale = f => { const m = make(f, { cast: false, recv: false }); s.add(m); return m; };
  pale(b => { for (let i = 0; i < 46; i++) { const x = -70 + i * 4.4; b.box(x, 0, -40, .2, 1.5, .2, rail); if (i < 45) for (const y of [.55, 1.1]) b.box(x + 2.2, y, -40, 4.4, .14, .1, rail); } });
  /* a few round trees along the far fields, no more */ const leaf = pale(b => { for (const [x, z, k] of [[-58, -66, 1.2], [-52, -69, .9], [-9, -88, 1.1], [30, -90, 1.3], [37, -86, 1], [72, -70, 1.2], [104, -74, 1.1], [98, -78, .8]]) { const g = mix(K[0].h[0], K[0].f[1], .5); b.cap([x, 0, z], [x, 3 * k, z], .4 * k, .3 * k, mix(g, '#7a6a5a', .5), 6); for (const [a, e, q] of [[0, 4.6, 2.5], [-1.6, 3.9, 1.8], [1.6, 3.8, 1.9]]) b.ball(x + a * k, e * k, z, q * k, q * .85 * k, q * k, (i, j) => i > 3 ? mix(g, '#ffffff', .1) : g, 9); } });
  /* two far buildings, they come along to every level, to the left and to the right of the farm */ const H0 = H9.map(f => pale(f)); H0[0].rotation.y = .32; H0[1].rotation.y = -.35;
  if (id === 'cyber') pale(b => { for (let i = 0; i < 26; i++) { const x = -190 + i * 17 + r() * 8, h = 12 + r() * 22; b.box(x, 0, -118, 8 + r() * 6, h, 4, mix('#565188', '#6e62a0', r())); } });
  if (id === 'space') { const m = new T.Mesh(new T.CircleGeometry(46, 36), flat({ color: '#8f86c0' })); m.position.set(-120, 190, -700); s.add(m); }
  /* the animals: they graze, look up now and then, and walk a few steps */
  const A = HERD.map(([k, x, z, q, d], i) => { const a = k === 'cow' ? P.cow(i % 2 ? co[2] : co[0], co[1]) : P.horse(id === 'fantasy' ? co[2] : i % 2 ? co[2] : mix(co[2], co[1], .45), co[3]); if (k === 'cow' && own('cata').wear) own('cata').wear('cow', a, 1); if (k === 'horse' && id === 'fantasy') a.head.add(make(b => b.cap([0, .74, .4], [0, 1.12, .66], .045, .01, '#e6d9a8', 6))); a.root.scale.setScalar(q); a.root.traverse(o => { o.castShadow = o.receiveShadow = false; }); s.add(a.root); return { a, k, x0: x, x: 0, z, d, g: i % 3 ? 1 : 0, u: 0, w: 2 + r() * 7, go: 0, ph: r() * 6, up: 0 }; });
  const HL = s.children.find(o => o.isHemisphereLight), SL = s.sun; let X = 26, cur = -1, t = 0;
  const paint = q => { const top = hx(q.top), low = hx(q.low), g = s.sky.geometry.attributes; for (let i = 0; i < g.position.count; i++) c.copy(low).lerp(top, clamp(g.position.getY(i) / 900 / .42)).toArray(g.color.array, i * 3); g.color.needsUpdate = true; s.background = top; s.fog.color.copy(low).lerp(top, .25); s.fog.near = 45; s.fog.far = 330; hills.forEach((m, i) => m.material.color.set(q.h[i])); fields.forEach(f => f.m.material.color.set(q.f[f.k])); if (!land.ground.material.isMine) land.ground.material = Object.assign(new T.MeshLambertMaterial(), { isMine: 1 }); land.ground.material.color.set(q.g); HL.color.set('#ffffff'); SL.color.set('#fff4de'); s.clouds.material.color.set('#ffffff'); };
  return {
    set(k, x) { X = x; H0[0].position.set(X - 31, 0, -66); H0[1].position.set(X + 34, 0, -74); if (k % K.length !== cur) paint(K[cur = k % K.length]); },
    hit() { }, launch() { }, groan() { },
    /* a good shot: the cattle look up, and one of them says so */ cheer(n) { A.forEach(q => { if (Math.random() < .35 + n * .2) { q.up = 1.2 + Math.random() * 1.6; q.go = 0; } }); if (n > 1) sfx('moo', .35); }, win() { A.forEach(q => { q.up = 3; q.go = 0; }); },
    step(dt) { t += dt; for (const q of A) { q.up = Math.max(0, q.up - dt); if ((q.w -= dt) < 0) { if (q.go) { q.go = 0; q.w = 5 + Math.random() * 9; } else { q.go = 1; q.w = 2 + Math.random() * 3; if (Math.abs(q.x) > 2.4) q.d = -Math.sign(q.x); } } const v = q.go && !q.up ? .55 : 0; q.x += q.d * v * dt; q.ph += v * dt * .8; q.a.trot(q.ph, v ? .45 : 0); q.g += ((q.up || q.go ? 0 : 1) - q.g) * (1 - Math.exp(-dt * 2.2)); q.a.head.rotation.x = q.g * (q.k === 'cow' ? 1.05 : 1.45) + S(t * 2.1 + q.z) * .05 * q.g; q.a.root.position.set(X + q.x0 + q.x, 0, q.z); const ry = q.d * Math.PI / 2 * .9; q.ry = q.ry == null ? ry : q.ry + (ry - q.ry) * (1 - Math.exp(-dt * 2)); q.a.root.rotation.y = q.ry; } },
  };
}
