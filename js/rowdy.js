/* ROWDY: what the good events have in common, for every event that says gz: 1.
   The crowd is made of the catapult's country folk (yokels.js) in little groups with gaps; whatever noise the event makes, they answer: a cheer gets jumping, waving, hats in the air and a roar, a miss gets a slump.
   R.on = this event is a gz event; tell(id) hears every sfx; R.yes / R.no fade by themselves; R.beat / R.bad are for the big meters (gizmo.js). */
import { T, many, dice, clamp } from './geo.js';
import { shapes, WHO } from './yokels.js';
import { bits } from './props.js';
import { sfx } from './sound.js';
import { touch } from './core.js';
export const R = { on: 0, yes: 0, no: 0, beat: 0, bad: 0, hats: 0, cool: 0 };
const YES = { cheer: 1, yeehaw: 1, perfect: .6, good: .22, boost: .4 }, NO = { aww: 1, bad: .35 };
export function tell(id) {
  if (!R.on) return; const y = YES[id], n = NO[id];
  if (y) { R.yes = Math.max(R.yes, y); if (y > .5) R.no = 0; if (y >= 1) { R.hats = 1; if (R.cool <= 0) { R.cool = 1.6; sfx('roar2', .7); } } if (id === 'perfect') R.beat = 1; else if (id === 'good') R.beat = Math.max(R.beat, .5); }
  if (n) { R.no = Math.max(R.no, n); if (n >= 1) R.yes = Math.min(R.yes, .2); if (id === 'bad') R.bad = 1; }
}
export const calm = on => { Object.assign(R, { on: on ? 1 : 0, yes: 0, no: 0, beat: 0, bad: 0, hats: 0, cool: 0 }); };
export function rowdy(dt) { R.cool -= dt; R.yes = Math.max(0, R.yes - dt * (R.yes > .6 ? .28 : .7)); R.no = Math.max(0, R.no - dt * .6); R.beat = Math.max(0, R.beat - dt * 3.2); R.bad = Math.max(0, R.bad - dt * 2.4); }

const SKIN = U => { const m = new T.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = h => {
  Object.assign(h.uniforms, U); h.vertexShader = h.vertexShader.replace('#include <common>', `#include <common>
    attribute vec3 arm; attribute vec4 iA; uniform float uT, uE, uY, uN;`)
  .replace('#include <begin_vertex>', `vec3 transformed = position;
    { float ph = iA.x, wild = iA.y, sits = iA.z, yes = clamp(uY * 1.35 - wild * .35, 0., 1.), no = clamp(uN * 1.2 - wild * .2, 0., 1.) * (1. - yes), up = clamp(max(yes, uE * step(.55, wild) * (.55 + .45 * sin(uT * 1.7 + ph * 5.))), 0., 1.);
      if (arm.z != 0.) { vec2 d = transformed.xy - arm.xy; float mine = arm.z < 0. ? up : up * smoothstep(.3, .8, yes), a = mix(.1 + .08 * sin(uT * 3. + ph), 2.7 + .3 * sin(uT * (7. + 5. * yes) + ph * 3.), mine); a = mix(a, 2.35, no) * arm.z; transformed.xy = arm.xy + vec2(d.x * cos(a) - d.y * sin(a), d.x * sin(a) + d.y * cos(a)); transformed.x -= arm.z * .16 * no; }
      float body = step(sits > .5 ? .35 : .79, transformed.y); transformed.y -= no * .1 * body; transformed.z += no * body * (transformed.y - .8) * .18;
      transformed.x += body * (transformed.y - .8) * (.09 * sin(uT * 2.3 + ph) * (.5 + uE) + .15 * sin(uT * 9. + ph) * yes);
      transformed.y += abs(sin(uT * 7.5 + ph)) * (sits > .5 ? .2 : .42) * yes + abs(sin(uT * 4.4 + ph)) * .1 * uE * wild * (1. - sits); }`); }; return m; };
const HATS = ['#ffd23f', '#e8463c', '#3f8fd0', '#7dda5a', '#ff7ac0', '#ffffff'];
/* the same call as props.crowd: seats [x, y, z, turn] → { jump(t, e) } */
export function folks(scene, seats, o = {}) {
  const top = touch ? 110 : 200; if (seats.length > top) seats = seats.filter((_, i) => i * top % seats.length < top); /* phones draw fewer of them */
  const r = dice(o.seed || 9), G = shapes(), L = G.map(() => []), U = { uT: { value: 0 }, uE: { value: .3 }, uY: { value: 0 }, uN: { value: 0 } }, mat = SKIN(U); let run = 3, gap = 0, k = (r() * 12) | 0, n = 0, keep = [];
  for (const s of seats) { if (seats.length > 16) { if (gap > 0) { gap--; continue; } if (--run <= 0) { run = 2 + (r() * 3 | 0); gap = 1 + (r() * 3.2 | 0); } } n++; const sit = n % 5 === 2 && seats.length > 16; k = (k + 5) % 12; L[sit ? 12 + (n / 5 | 0) % 4 : k].push(s); keep.push(s); }
  G.forEach((g, i) => { const l = L[i]; if (!l.length) return; const e = new T.BufferGeometry(); for (const a in g.attributes) e.setAttribute(a, g.attributes[a]); e.setAttribute('iA', new T.InstancedBufferAttribute(new Float32Array(l.flatMap(() => [r() * 6.28, r(), WHO[i].s ? 1 : 0, 0])), 4)); scene.add(many(e, l.map(s => [s[0], s[1], s[2], s[3] || 0, 1.08 + r() * .14]), { mat, cast: false })); });
  const fx = bits(scene, 60); let last = 0;
  return { jump(t, e = .2) { const dt = clamp(t - last, 0, .05); last = t; U.uT.value = t; U.uE.value += (Math.min(1, e * 1.5) - U.uE.value) * Math.min(1, dt * 5); U.uY.value += (R.yes - U.uY.value) * Math.min(1, dt * 14); U.uN.value += (R.no - U.uN.value) * Math.min(1, dt * 8);
    if (R.hats && keep.length) { R.hats = 0; for (let i = 0; i < 26; i++) { const s = keep[(Math.random() * keep.length) | 0]; fx.add(s[0], s[1] + 2, s[2], { c: HATS[i % 6], v: 1.4, up: 6 + Math.random() * 2.5, s: .17, g: 6.5, l: 2.2 }); } } fx.step(dt); } };
}
