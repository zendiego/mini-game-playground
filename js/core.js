/* The stage: one renderer, one camera, one sun; and the buttons. */
import { now } from './theme.js';
import { T, clamp, lerp } from './geo.js'; import { win } from './screen.js'; import { pad, read, rumble, btn, name } from './pad.js'; export { pad };

export const touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
export const canvas = document.getElementById('gl');
export const rend = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
rend.outputColorSpace = T.LinearSRGBColorSpace; rend.shadowMap.enabled = true; rend.shadowMap.type = T.PCFShadowMap;
export const cam = new T.PerspectiveCamera(45, 1, .3, 1400);
export const view = { w: 1, h: 1, tall: false, fov: 45, u: 3, q: 1 };

/* a new empty scene with the light of Grand Farto: .68 all round, .38 from the sun, a little more from above */
export function stage(o = {}) {
  const w = now.w; if (w) o = { ...o, sky: o.dusk ? w.dusk[1] : w.sky[1], fog: o.dusk ? w.fogD : w.fog };
  const s = new T.Scene(), dusk = o.dusk;
  s.background = new T.Color(o.sky || '#7cc4f2'); s.fog = new T.Fog(o.fog || '#bfe2f5', o.near || 90, o.far || 620);
  const a = new T.HemisphereLight('#ffffff', dusk ? '#8a80b8' : '#dfe6ff', (dusk ? .62 : .72) * Math.PI); if (dusk) a.color.set('#d4c4f0'); s.add(a);
  const d = new T.DirectionalLight(dusk ? '#ffc98a' : '#fff4dc', (dusk ? .46 : .42) * Math.PI); d.castShadow = true; const n = touch ? 1024 : 2048, r = o.shadow || 22;
  d.shadow.mapSize.set(n, n); Object.assign(d.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 160 }); d.shadow.bias = -.00015; d.shadow.normalBias = .03; d.shadow.radius = 1.5;
  s.add(d, d.target); s.sun = d; const dir = new T.Vector3(...(o.sun || [-.5, .78, .42])).normalize();
  s.follow = (x, y, z) => { const g = r * 2 / n * 8; x = Math.round(x / g) * g; z = Math.round(z / g) * g; d.target.position.set(x, y, z); d.position.set(x, y, z).addScaledVector(dir, 80); }; s.follow(0, 0, 0); return s;
}
export function drop(s) { if (!s) return; s.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) { o.material.map.dispose(); o.material.dispose(); } } if (o.isInstancedMesh) o.dispose(); if (o.isSkinnedMesh) o.skeleton.dispose(); if (o.isLight && o.shadow) o.shadow.dispose(); }); }

export function size() {
  const { w, h } = win(); view.w = w; view.h = h; view.tall = h > w * 1.05; view.u = view.tall ? Math.min(w / 200, h / 400) : Math.min(w / 384, h / 206);
  document.documentElement.style.setProperty('--u', view.u + 'px'); document.body.classList.toggle('tall', view.tall);
  rend.setPixelRatio(Math.min(devicePixelRatio || 1, touch ? 1.75 : 2) * view.q); rend.setSize(w, h, false); lens(view.fov);
}
/* fov is meant for a wide picture; on a tall phone it opens so that the same things stay in sight */
export function lens(f) { view.fov = f; const a = view.w / view.h, k = Math.tan(f * Math.PI / 360) * clamp(1.5 / a, 1, 2.05); cam.aspect = a; cam.fov = Math.atan(k) * 360 / Math.PI; cam.updateProjectionMatrix(); }
const at = new T.Vector3(), L = new T.Vector3(); let shake = 0;
export const eye = new T.Vector3();
/* look from a to b; k: how quickly the camera gets there (none: at once) */
export function look(a, b, f, k, dt) { if (f && Math.abs(f - view.fov) > .02) lens(k ? lerp(view.fov, f, 1 - Math.exp(-k * dt)) : f); if (!k) { eye.set(...a); at.set(...b); } else { const t = 1 - Math.exp(-k * dt); eye.lerp(L.set(...a), t); at.lerp(L.set(...b), t); } }
export function jolt(a) { shake = Math.max(shake, a); rumble(a); }
export function draw(s, dt) { shake *= Math.exp(-dt * 7); cam.position.copy(eye); if (shake > .002) cam.position.add(L.set((Math.random() - .5) * shake, (Math.random() - .5) * shake, 0)); cam.lookAt(at); rend.render(s, cam); if (inset.on && inset.w > .01) small(s); }
/* a second window into the same scene, with its own camera: x y w h in parts of the screen from the top left, pos, at, fov, focus = where its shadows are, big = worth its own shadows; marks = spot() answers for this window */
export const inset = { on: false, x: 0, y: 0, w: 0, h: 0, pos: [0, 0, 0], at: [0, 0, 0], fov: 45, focus: 0, main: 0, big: false, marks: false }; const cam2 = new T.PerspectiveCamera(45, 1, .1, 700);
function small(s) { const I = inset, x = I.x * view.w, y = I.y * view.h, w = I.w * view.w, h = I.h * view.h; cam2.fov = I.fov; cam2.aspect = w / h; cam2.updateProjectionMatrix(); cam2.position.set(...I.pos); cam2.lookAt(...I.at); rend.setScissorTest(true); rend.setScissor(x, view.h - y - h, w, h); rend.setViewport(x, view.h - y - h, w, h); if (I.big) s.follow(I.focus, 0, 0); else rend.shadowMap.autoUpdate = false; rend.render(s, cam2); rend.shadowMap.autoUpdate = true; if (I.big) s.follow(I.main, 0, 0); rend.setScissorTest(false); rend.setViewport(0, 0, view.w, view.h); }
/* where a point of the world is on the screen, in css pixels */
export function spot(x, y, z) { if (inset.on && inset.marks) { L.set(x, y, z).project(cam2); return { x: (inset.x + (L.x + 1) / 2 * inset.w) * view.w, y: (inset.y + (1 - L.y) / 2 * inset.h) * view.h, ok: L.z < 1 }; } L.set(x, y, z).project(cam); return { x: (L.x + 1) / 2 * view.w, y: (1 - L.y) / 2 * view.h, ok: L.z < 1 }; }
/* slide the picture so that a card has room beside it (or under it on a tall phone); 0: back to the middle */
export function aside(k) { if (!k) return cam.clearViewOffset(); const W = view.w, H = view.h; view.tall ? cam.setViewOffset(W, H, 0, H * .24 * k, W, H) : cam.setViewOffset(W, H, -W * .24 * k, 0, W, H); }
export const ray = new T.Raycaster();
export function aim(px, py) { ray.setFromCamera(new T.Vector2(px / view.w * 2 - 1, 1 - py / view.h * 2), cam); return ray.ray; }

/* ---- buttons: l r u d a b, from keys, pads on the screen, a tap or a gamepad ---- */
export const held = {}; let sink = null;
let mine = null; /* an event may give letters of its own (physical keys, so AZERTY is fine): own({ KeyF: 'l' }) */
/* feel.f(k, 0): a button goes down, (k, 1): the event has dealt with it, (k, 2): let go, (k, 3): dealt with that; (): all up. The screen shows it (ui.js). */
export const feel = { f: null }, tell = (k, n) => feel.f && feel.f(k, n), letters = () => mine;
export const own = m => { mine = m; }, listen = s => { sink = s; mine = null; for (const k in held) held[k] = false; tell(); };
export function down(k, e) { if (held[k]) return; held[k] = true; tell(k, 0); sink && sink.down && sink.down(k, e); tell(k, 1); }
export function up(k, e) { if (!held[k]) return; held[k] = false; tell(k, 2); sink && sink.up && sink.up(k, e); tell(k, 3); }
export const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'a', Enter: 'a', KeyX: 'b', ShiftLeft: 'b', ShiftRight: 'b', KeyE: 'b', Escape: 'esc', KeyM: 'mute' };
/* what the letter keys are called on this keyboard: the W place says Z on a French one */
const glyph = {}; export const word = c => c === 'Space' ? 'SPACE' : c === 'ArrowUp' ? 'UP' : c === 'ArrowDown' ? 'DOWN' : c === 'ArrowLeft' ? 'LEFT' : c === 'ArrowRight' ? 'RIGHT' : glyph[c] || c.replace(/Key|Digit/, '');
/* and on a controller, the button that does it (pad.js) */ export const button = c => btn(c, Object.keys(KEY).filter(k => KEY[k] === KEY[c])); export const cap = c => pad.on && name(button(c)) || word(c);
/* what to write on a key drawn by a game itself: t is what a thumb on the glass should read. Put tag(c, t) into its element and the name follows whoever is playing */
export const named = (c, t) => touch && !pad.on ? t : cap(c), tag = (c, t = '') => `data-c="${c}" data-t="${t}"`;
try { navigator.keyboard.getLayoutMap().then(m => m.forEach((v, c) => { if (/^Key/.test(c) && /^[a-z]$/i.test(v)) glyph[c] = v.toUpperCase(); }), () => { }); } catch (e) { }
/* left and right, as this player presses them */ export const ad = () => touch && !pad.on ? '\u25C0, \u25B6' : cap('KeyA') + ', ' + cap('KeyD');
/* a key lets go of what it pressed, even if the letters changed meanwhile */ const dn = {};
addEventListener('keydown', e => { if (/^Key/.test(e.code) && /^[a-z]$/i.test(e.key)) glyph[e.code] = e.key.toUpperCase(); const k = mine && mine[e.code] || KEY[e.code]; if (!k || e.ctrlKey || e.metaKey) return; if (e.target.closest && e.target.closest('button') && k === 'a') e.preventDefault(); if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (!e.repeat) { dn[e.code] = k; down(k); } });
addEventListener('keyup', e => { const k = dn[e.code] || KEY[e.code]; delete dn[e.code]; if (k) up(k); });
addEventListener('blur', () => { for (const k in held) up(k); });
/* ---- the controller: its buttons are turned into key places (pad.js), or into steps through a menu ---- */
const MENU = { A: 'a', B: 'back', MENU: 'start', LB: 'tl', RB: 'tr', Y: 'any', LL: 'l', LR: 'r', LU: 'u', LD: 'd', DL: 'l', DR: 'r', DU: 'u', DD: 'd' }, was = {}, src = {}; let rep = 0, rk = '', pt = 0;
const code = b => { if (b === 'MENU') return 'esc'; if (b === 'VIEW') return 'mute'; const c = pad.sp.m[b]; return c && (mine && mine[c] || KEY[c]) || ''; };
const let1 = b => { const k = src[b]; was[b] = false; src[b] = ''; if (k && !Object.keys(src).some(o => src[o] === k)) up(k); };
export function pads() {
  const menu = pad.menu = !!(sink && sink.menu), now = performance.now(), dt = Math.min(.1, (now - pt) / 1000); pt = now; const on = read();
  if (!on) { for (const b in was) if (was[b]) let1(b); rk = ''; return; }
  for (const b in on) { if (on[b] === !!was[b]) continue; if (!on[b]) { let1(b); continue; } was[b] = true; const k = src[b] = sink && sink.menu ? MENU[b] : code(b); if (!k) continue; if (menu && 'lrud'.includes(k)) { rk = b; rep = .38; } /* a menu hears every press, also when the last one was for a game */ if (sink && sink.menu) held[k] = false; down(k); }
  /* a held direction keeps walking through a menu, and the other stick rolls a long list */
  if (menu && sink && sink.menu) { if (rk && on[rk]) { if ((rep -= dt) < 0) { rep = .11; sink.down(src[rk]); } } else rk = ''; if (pad.ry && sink.roll) sink.roll(pad.ry * dt); }
}
/* how far to the right (x) or down (y): all the way with a key, as far as it is tilted with a stick */
export const axis = k => { const v = pad.on ? k === 'x' ? pad.x : pad.y : 0; return v || (k === 'x' ? (held.r ? 1 : 0) - (held.l ? 1 : 0) : (held.d ? 1 : 0) - (held.u ? 1 : 0)); };
/* a length of more than 1 is cut to 1, less than 1 is a gentle push */ export const push = l => Math.max(1, l);
addEventListener('resize', size);
