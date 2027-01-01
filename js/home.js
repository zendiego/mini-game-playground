/* The playground behind the menus, and the podium at the end. */
import { T, B, make, sign, TAU, many, mix } from './geo.js';
import { stage, look, view, cam } from './core.js';
import { person, CAST, who, POSE, run } from './people.js';
import * as P from './props.js';

const RED = '#f0524a', BLU = '#3f8fe0', YEL = '#ffd23f', GRN = '#5fc46a', ORG = '#ff9a3c', VIO = '#9a78e0', STEEL = '#dfe5ee';
/* a real playground: slide, swings, climbing dome, seesaw, sandbox, spring riders on a soft colored floor */
export function yard() {
  const s = stage({ sky: '#8fd0f5', fog: '#cfe8f5', shadow: 13 }); P.valley(s, { seed: 11, clear: (x, z, m = 0) => Math.abs(x) < 20 + m && z > -26 - m && z < 40 + m, farm: 0, trees: 130 });
  s.add(make(b => {
    /* the soft floor, in rings like a target, and blobs of color */ b.disc(0, .012, 0, 16, '#58b4a4', 44); b.disc(0, .018, 1, 9.6, '#f3b45c', 36); b.disc(0, .024, 1, 7.2, '#ffd27a', 36); b.disc(-9.5, .022, -6, 3.6, '#6f9be8', 24); b.disc(8.6, .022, -7, 4, '#ee8a80', 24); b.disc(0, .016, -11, 4.2, '#8fd08a', 24);
    /* slide with its tower */ b.at(-6.8, 0, -6.6, q => { for (const [x, z] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) q.cap([x, 0, z], [x, 4.1, z], .1, .1, BLU, 8); q.box(0, 2.1, 0, 2, .16, 2, YEL); q.tube([[4, 1.75, 1.75], [5.5, .05, .05]], (e, k) => k % 2 ? RED : '#ff7b70', 4); for (const x of [-.95, .95]) q.box(x, 2.3, 0, .08, .75, 1.7, GRN);
      for (let i = 0; i < 6; i++) q.cap([-.5, .35 + i * .34, -1.25 + i * .05], [.5, .35 + i * .34, -1.25 + i * .05], .05, .05, STEEL, 6); for (const x of [-.55, .55]) q.cap([x, 0, -1.4], [x, 2.9, -.95], .06, .06, STEEL, 7);
      const L = [[2.2, .9], [1.9, 1.5], [.75, 3.5], [.42, 4.3], [.38, 5]]; for (let i = 0; i < 4; i++) { const [a, z] = L[i], [c, w] = L[i + 1]; q.face([[-.5, a, z], [.5, a, z], [.5, c, w], [-.5, c, w]], ORG, [0, -9, 0]); q.face([[-.5, a - .06, z], [.5, a - .06, z], [.5, c - .06, w], [-.5, c - .06, w]], '#d97a22', [0, 9, 0]); for (const x of [-.52, .52]) q.cap([x, a + .12, z], [x, c + .12, w], .09, .09, RED, 7); } q.cap([0, 0, 4.5], [0, .38, 4.5], .1, .1, BLU, 7); }, .55);
    /* swing frame (the seats move, see below) */ b.at(7.4, 0, -6.4, q => { for (const x of [-2.5, 2.5]) for (const z of [-1, 1]) q.cap([x, 0, z * 1.25], [x, 3.6, 0], .1, .1, x < 0 ? RED : YEL, 8); q.cap([-2.7, 3.6, 0], [2.7, 3.6, 0], .11, .11, BLU, 9); }, -.42);
    /* climbing dome */ b.at(.2, 0, -11, q => { const R = 2.9, N = 8, pt = (i, k) => { const e = i * Math.PI / 8, a = (k + (i % 2) / 2) / N * TAU; return [Math.sin(a) * Math.cos(e) * R, Math.sin(e) * R, Math.cos(a) * Math.cos(e) * R]; }, C = [VIO, GRN, ORG, RED]; for (let i = 0; i < 4; i++) for (let k = 0; k < N; k++) { const a = pt(i, k); if (i) q.cap(a, pt(i, k + 1), .05, .05, C[i], 6); if (i < 3) { q.cap(a, pt(i + 1, k), .05, .05, C[i], 6); q.cap(a, pt(i + 1, i % 2 ? k + 1 : k - 1), .05, .05, C[i], 6); } else q.cap(a, [0, R, 0], .05, .05, RED, 6); q.ball(...a, .09, .09, .09, YEL, 7); } });
    /* sandbox with a castle and a bucket */ b.at(5.6, 0, -1.9, q => { q.disc(0, .2, 0, 1.45, '#f2dca0', 8); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; q.at(Math.sin(a) * 1.42, 0, Math.cos(a) * 1.42, w => w.box(0, 0, 0, 1.2, .3, .22, [RED, YEL, GRN, BLU][i % 4]), a); } for (const [x, z, h] of [[-.75, -.35, .5], [.15, -.6, .62], [-.25, .45, .36]]) q.at(x, 0, z, w => { w.tube([[.18, .27, .27], [.18 + h, .19, .19]], '#e2c583', 9); w.tube([[.18 + h, .24, .24], [.3 + h, .22, .22]], '#edd397', 9); }); q.at(.75, .2, .45, w => w.tube([[0, .14, .14], [.3, .2, .2]], RED, 10)); });
    /* seesaw */ b.at(-5.7, 0, -1.6, q => { q.tube([[0, .42, .42], [.5, .12, .12]], GRN, 8); q.at(0, .56, 0, w => { w.box(0, 0, 0, 3.5, .1, .34, YEL); for (const x of [-1.5, 1.5]) { w.cap([x * .78, .08, 0], [x * .78, .45, 0], .035, .035, STEEL, 6); w.cap([x * .78, .45, -.2], [x * .78, .45, .2], .04, .04, RED, 6); w.box(x, .1, 0, .4, .06, .36, BLU); } }, 0, 0, .2); }, .35);
    /* lights with flags between them */ for (const x of [-10.5, 10.5]) P.pole(b, x, -3, 5.6); P.bunting(b, [-10.5, 5.4, -3], [0, 6.5, -6.5], .6, 14); P.bunting(b, [0, 6.5, -6.5], [10.5, 5.4, -3], .6, 14); P.pole(b, 0, -6.5, 6.5, STEEL);
    /* a low fence in crayon colors, hedges */ for (let i = 0; i < 44; i++) { const a = Math.PI * .58 + i / 43 * Math.PI * .84, x = Math.sin(a) * 17, z = Math.cos(a) * 17; b.at(x, 0, z, q => { q.box(0, 0, 0, .34, 1.15, .12, [RED, ORG, YEL, GRN, BLU, VIO][i % 6]); q.slab([[-.17, 1.15], [.17, 1.15], [0, 1.42]], -.06, .06, [RED, ORG, YEL, GRN, BLU, VIO][i % 6]); }, a); }
  }));
  /* what moves: two swings and two spring riders */
  const mv = s.toys = [], sw = new T.Group(); sw.position.set(7.4, 0, -6.4); sw.rotation.y = -.42; s.add(sw); [-1.15, 1.15].forEach((x, i) => { const g = make(b => { for (const k of [-.3, .3]) b.cap([k, 0, 0], [k, -2.7, 0], .022, .022, STEEL, 5); b.box(0, -2.78, 0, .78, .08, .36, i ? GRN : RED); }); g.position.set(x, 3.6, 0); sw.add(g); mv.push(t => { g.rotation.x = Math.sin(t * 1.75 + i * 1.3) * (i ? .5 : .32); }); });
  [[-3.2, -4.3, GRN, .5], [3.1, -4.4, VIO, -.5]].forEach(([x, z, c, ry], i) => { s.add(make(b => { for (let k = 0; k < 6; k++) b.tube([[.04 + k * .075, .17, .17], [.085 + k * .075, .17, .17]], k % 2 ? '#3a4054' : STEEL, 10); }, {})); const sp = s.children[s.children.length - 1]; sp.position.set(x, 0, z); const g = make(b => { /* a fish and a snail nobody has to feed */ b.ball(0, .38, 0, .24, .34, .62, c, 12); b.ball(0, .68, .55, .23, .25, .25, c, 11); for (const k of [-1, 1]) { b.ball(k * .15, .78, .7, .08, .09, .06, '#ffffff', 8); b.ball(k * .16, .78, .76, .035, .045, .02, '#20222c', 7); b.cap([0, .74, .3], [k * .32, .8, .3], .035, .035, YEL, 6); } i ? b.at(0, .5, -.25, q => { q.tube([[-.12, .36, .36], [.12, .36, .36]], ORG, 14); q.tube([[-.15, .2, .2], [.15, .2, .2]], YEL, 12); }, 0, 0, Math.PI / 2) : b.slab([[-.3, .95], [0, .45], [.3, .95]], -.85, -.72, ORG); b.box(0, .68, -.02, .36, .06, .34, YEL); }); g.position.set(x, .48, z); g.rotation.order = 'YXZ'; g.rotation.y = ry; s.add(g); mv.push(t => { g.rotation.x = Math.sin(t * 2.6 + i * 2) * .13; }); });
  s.play = t => mv.forEach(f => f(t)); s.play(0);
  return s;
}
export class Home {
  constructor() { this.s = yard(); this.folk = []; this.t = 0; this.big = null; }
  cast(ids) { this.clear(); ids.forEach((id, i) => { const p = person(who(id)), n = ids.length, x = (i - (n - 1) / 2) * 1.12; p.root.position.set(x, 0, -Math.abs(x) * .12 + (i % 2 ? -.35 : 0)); p.root.rotation.y = -x * .07; p.k0 = i; this.s.add(p.root); this.folk.push(p); }); }
  clear() { for (const p of this.folk) this.s.remove(p.root); this.folk = []; if (this.big) { this.s.remove(this.big.root); this.big = null; } }
  one(id) { if (this.big && this.big.cfg.id === id) return; this.clear(); this.big = person(who(id)); this.big.t0 = this.t; this.s.add(this.big.root); }
  step(dt) {
    this.t += dt; const t = this.t, PO = [POSE.hips, POSE.fist, POSE.flex, POSE.cheer, POSE.crossed, POSE.point, POSE.shrug]; this.s.play(t);
    this.folk.forEach((p, i) => { const q = PO[(i * 3 + Math.floor((t + i * 1.7) / 4.5)) % PO.length], o = { ...q, b: [Math.sin(t * 3 + i) * .012 - .012, ...(q.b ? q.b.slice(1) : [0, 0, 0])] }; p.pose(o).step(dt, 7); });
    if (this.big) { const p = this.big, u = t - p.t0; p.pose(u < 1.1 ? POSE.fist : PO[Math.floor(u / 3.4) % PO.length]).step(dt, 8); p.root.rotation.y = u < 1.6 ? .1 : .1 + (u - 1.6) * .7; }
    if (this.mode === 'title') { cam.clearViewOffset(); const w = Math.sin(t * .14); look(view.tall ? [w * 1.3, 1.7, 7.4] : [w * 1.6, 1.35, 7.2], [0, view.tall ? 1.75 : 1.68, 0], view.tall ? 46 : 38); }
    else if (this.big) { const W = view.w, H = view.h; if (view.tall) cam.setViewOffset(W, H, 0, H * .235, W, H); else cam.setViewOffset(W, H, -W * .295, H * .14, W, H); look([0, 1.15, 5.6], [0, 1.02, 0], view.tall ? 33 : 38); }
    this.s.follow(0, 0, 0);
  }
}
/* the end: three on big toy blocks, medals held up */
export function podium(top, me) {
  const s = yard(), H = [1.3, .88, .46], X = [0, -1.5, 1.5]; s.add(make(b => { X.forEach((x, i) => { const c = [RED, BLU, GRN][i]; b.box(x, 0, .25, 1.36, H[i] - .02, 1.1, c, { top: mix(c, '#ffffff', .25) }); for (const k of [-1, 1]) b.box(x + k * .62, .05, .815, .07, H[i] - .12, .02, mix(c, '#ffffff', .4)); }); })); X.forEach((x, i) => { const g = sign(['1', '2', '3'][i], .42, .36, { bg: ['#ffd23f', '#e4eaf4', '#e09a5a'][i], col: '#2a1c00' }); g.position.set(x, H[i] - .24, .84); s.add(g); });
  s.add(make(b => { b.at(-6, 0, -9, q => P.stands(q, 9, 4)); b.at(5.5, 0, -10, q => P.stands(q, 9, 4)); })); const cr = P.crowd(s, [...P.seatsFor(-6, -9, 0, 9, 4), ...P.seatsFor(5.5, -10, 0, 9, 4)]);
  const f = top.slice(0, 3).map((id, i) => { const p = person(who(id)); p.root.position.set(X[i], H[i] - .02, .25); s.add(p.root); const m = make(b => b.at(0, -.05, .06, q => q.tube([[0, .11, .075], [.03, .1, .066]], ['#ffd23f', '#e4eaf4', '#e09a5a'][i], 12), 0, Math.PI / 2)); p.hold('R', m); return p; });
  const bt = P.bits(s, 160); let t = 0;
  return { scene: s, step(dt) { t += dt; s.play(t); cr.jump(t, .5); f.forEach((p, i) => p.pose(i ? (Math.sin(t * 2 + i) > 0 ? POSE.fist : POSE.hips) : (Math.floor(t / 2) % 2 ? POSE.cheer : POSE.fist)).step(dt, 8)); if (Math.random() < dt * 26) bt.add((Math.random() - .5) * 7, 5.4, (Math.random() - .5) * 3 + 1, { c: ['#e8463c', '#ffd23f', '#3f7fd0', '#ffffff', '#8fd14f'][(Math.random() * 5) | 0], up: 0, v: 1.2, s: .06, g: 1.3, l: 3 }); bt.step(dt); cam.clearViewOffset(); const a = Math.sin(t * .25) * .35; look([Math.sin(a) * 7.4, 2.1, Math.cos(a) * 7.4], [0, view.tall ? .7 : 1.15, 0], 40); s.follow(0, 0, 0); } };
}
