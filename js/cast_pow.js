/* BARNYARD BADMINTON: the power-ups of the characters from the other games (cast_more.js). birdpow.js takes them in; k is explained there.
   Seven ways for it to happen, each with the person's own things out of cast_sigs.js, colours and words:
   rain = it comes down on the other one, ring = it circles them, swarm = it runs in from both sides, drop = one huge one lands and bounces them, cloud = they can't see, wall = sound or light in rings, wrap = it winds round them */
import { T, make, lerp, clamp, TAU, ease } from './geo.js';
import { MORE_SIGS } from './cast_sigs.js';
const S = Math.sin, C = Math.cos, R = (a = 1) => (Math.random() * 2 - 1) * a;
const thing = (k, id, i, s, o) => { const m = k.add(make(MORE_SIGS[id].m[i].p), o); m.scale.setScalar(s); return m; };
const glit = (k, c, n, h = 1.2) => { for (let i = 0; i < n; i++) k.bt.add(k.op.x + R(.6), h + R(.6), k.op.z + R(.5), { c: c[i % c.length], v: .8, s: .09, g: -.3, l: .7 }); };
const FX = {
  rain(k, d) { k.sfx('whoosh'); for (let i = 0; i < 12; i++) { const m = thing(k, d.id, d.i, 1.5 * (d.s || 1), { cast: false }), x = k.op.x + R(1.5), z = k.op.z + R(1), w = Math.random() * .45, q = R(3); let hit = 0; k.fx(k.B.T + 1.2, u => { const v = clamp((u - w) * 3); m.visible = v > 0; m.position.set(x, v < 1 ? lerp(6, .22, v * v) : .22 + Math.abs(S((u - w) * 14)) * .5 * Math.max(0, 1 - (u - w - .33) * 4), z); m.rotation.set(q + v * 5, q, v * 3); if (v >= 1 && !hit) { hit = 1; k.sfx('step', .4); k.bt.burst(4, x, .2, z, { c: d.p, v: 2, s: .07 }); } }); } },
  ring(k, d) { k.sfx('swish'); for (let i = 0; i < 7; i++) { const m = thing(k, d.id, d.i, 1, { cast: false }), a = i / 7 * TAU; k.fx(k.B.T + 1.2, u => { const q = u * 10 + a; m.position.set(k.op.x + S(q) * .85, 1.25 + S(q * 1.7) * .45, k.op.z + C(q) * .85); m.rotation.set(S(q) * .4, q, 0); m.scale.setScalar(1.3 * (d.s || 1) * Math.max(.01, S(clamp(u * 1.02) * Math.PI)) ** .4); if (!i && Math.random() < .4) glit(k, d.p, 1); }); } },
  swarm(k, d) { k.sfx('cheer', .5); for (let i = 0; i < 9; i++) { const m = thing(k, d.id, d.i, 1.5 * (d.s || 1)), a = i / 9 * TAU, x0 = (i % 2 ? 1 : -1) * 5.2; k.fx(k.B.T + 1.3, u => { const v = ease(u * 4), q = a + u * 8, r = .65 + S(u * 36 + i) * .12, x = lerp(x0, k.op.x + S(q) * r, v), z = lerp(1.4 + i * .5, k.op.z + C(q) * r, v); m.position.set(x, .25 + Math.abs(S(u * 28 + i)) * .7, z); m.rotation.set(S(u * 40 + i) * .35, Math.atan2(k.op.x - x, k.op.z - z), 0); }); } },
  drop(k, d) { k.op.bt = -.38; k.sfx('whoosh'); const m = thing(k, d.id, d.i, 3.6 * (d.s || 1)), x = k.op.x + (k.op.x > 0 ? -1.15 : 1.15), z = k.op.z; let down = 0; const h = 1.15 * (d.s || 1); k.fx(k.B.T + 1.1, u => { const t = u * (k.B.T + 1.1), v = clamp(t / .38); m.position.set(x, lerp(8, h, v * v) + (v < 1 ? 0 : Math.abs(S((t - .38) * 9)) * .35 * Math.max(0, 1 - (t - .38) * 1.6)), z); m.rotation.y = .4 + v * .5; if (v >= 1 && !down) { down = 1; k.jolt(.8); k.sfx('crash'); k.sfx('thoonk'); for (let i = 0; i < 34; i++) { const a = i / 34 * TAU; k.bt.add(x + S(a) * .6, .1, z + C(a) * .6, { c: d.p[i % d.p.length], vx: S(a) * 5, vz: C(a) * 5, up: 2, v: 1, s: .13, l: .9 }); } } }); },
  cloud(k, d) { k.sfx('splash', .6); k.fx(k.B.T + .8, u => { for (let i = 0; i < 4; i++) k.bt.add(k.op.x + R(.6), 1.35 + R(.5), k.op.z + R(.45), { c: d.p[i % d.p.length], v: .7, s: .26 * (1 - u * .5), g: -.3, l: 1.1, gr: 1.4 }); }); },
  wall(k, d) { k.sfx('boost'); k.jolt(.25); for (let i = 0; i < 6; i++) { const m = k.add(new T.Mesh(new T.TorusGeometry(1, .07, 6, 28), new T.MeshBasicMaterial({ color: d.p[i % d.p.length], transparent: true, opacity: .85, fog: false })), { cast: false }); m.visible = false; k.fx(k.B.T + .9, u => { const v = clamp((u - i * .09) * 2.2); m.visible = v > 0 && v < 1; m.position.set(lerp(k.me.x, k.op.x, v), 1.4, lerp(k.me.z, k.op.z, v)); m.lookAt(k.me.x, 1.4, k.me.z + .01); m.scale.setScalar(.15 + v * 1.1); m.material.opacity = .9 * (1 - v * .7); }); } k.fx(k.B.T + .6, () => { if (Math.random() < .5) glit(k, d.p, 2); }); },
  wrap(k, d) { k.sfx('ratchet'); const g = k.add(make(b => { for (let i = 0; i < 6; i++) b.at(0, .18 + i * .2, 0, q => q.tube([[0, .27, .23], [.1, .27, .23]], d.p[i % d.p.length], 14), 0, i % 2 ? .13 : -.13); })); k.fx(k.B.T + 1, u => { g.position.set(k.op.x, k.op.y || 0, k.op.z); g.scale.setScalar(Math.max(.01, ease(u * 7))); g.rotation.y = (1 - ease(u * 5)) * 9; }); },
};
/* id: [name, what they holler, colour, how, what it does to the other one, which of their three things, colours, size] */
const P = {
  frat: ['DOLLAR SLICE NIGHT', 'PIZZA\'S HERE, BRO!', '#ffb02f', 'rain', 'grab', 0, ['#ffc23f', '#d8402a']],
  geek: ['HARD MATH', 'SOLVE FOR X', '#a98aff', 'ring', 'grope', 0, ['#a98aff', '#b6f09a'], .9],
  big: ['BELLY FLOP', 'LOOK OUT BELOW!', '#ffc23f', 'drop', 'bounce', 2, ['#ffc23f', '#7cc24e']],
  dem: ['LONG SPEECH', 'AND IN CONCLUSION, PART ONE', '#8ab4ff', 'wall', 'sad', 0, ['#3a6fe8', '#ffffff']],
  rep: ['TRICKLE DOWN', 'ANY MINUTE NOW', '#ffd23f', 'rain', 'grab', 1, ['#ffd23f', '#e0a030'], .9],
  valley: ['AS IF', 'LIKE, TALK TO THE HAND', '#ff8ac0', 'wall', 'sad', 0, ['#ff6fae', '#4de1ff']],
  glam: ['PAPARAZZI', 'NO PICTURES! OKAY, PICTURES', '#fff6a0', 'ring', 'grope', 2, ['#ffffff', '#fff6a0']],
  mullet: ['MONSTER TIRE', 'SHE ROLLED OFF AGAIN!', '#ff8a2f', 'drop', 'bounce', 2, ['#3a3f52', '#ffd23f'], .9],
  goth: ['KEVIN AND FRIENDS', 'FLY, MY SADNESS', '#b06bff', 'swarm', 'flail', 1, ['#5a3a86', '#2a2438']],
  mill: ['BRUNCH RUSH', 'THERE GOES THE DEPOSIT', '#a8d45a', 'rain', 'grab', 0, ['#a8d45a', '#c98a45'], .9],
  genz: ['DANCE TREND', 'EVERYBODY IS DOING IT', '#4de1ff', 'wall', 'flail', 0, ['#4de1ff', '#ff4f9a', '#9be564']],
  evan: ['CASSEROLE DELUGE', 'TAKE ONE HOME, HON', '#ff8a3b', 'rain', 'grab', 0, ['#ff8a3b', '#8ab84a'], .8],
  sales: ['LIMITED OFFER', 'TODAY ONLY! SIGN HERE!', '#dfe5ee', 'ring', 'grab', 0, ['#ffffff', '#3a6fe8']],
  rock: ['POWER CHORD', 'GOODNIGHT, SHUTTLECOCK!', '#ff7a2f', 'wall', 'flail', 0, ['#ff7a2f', '#ffd23f', '#e8344a']],
  tech: ['DRONE FLEET', 'IT IS STILL IN BETA', '#4de1ff', 'swarm', 'flail', 1, ['#4de1ff', '#ffffff'], .8],
  influ: ['FREE GIFTS', 'USE MY CODE!', '#ff8ac0', 'rain', 'grab', 2, ['#4de1ff', '#ff6fae'], .8],
  stream: ['LAG SPIKE', 'THAT IS NOT MY PING', '#9be564', 'ring', 'grope', 1, ['#9be564', '#ff6fae', '#4de1ff'], .9],
  tuber: ['PAINT PRANK', 'IT IS JUST A PRANK, GUYS!', '#4de1ff', 'cloud', 'cough', 2, ['#4de1ff', '#ff6fae', '#ffd23f']],
  suit: ['MANDATORY MEETING', 'QUICK SYNC? TWO HOURS', '#c98a52', 'drop', 'bounce', 2, ['#8a5426', '#dfe5ee']],
  drunk: ['BAD BREATH', 'DID I SAY THAT OUT LOUD?', '#9be564', 'cloud', 'cough', 0, ['#9be564', '#d9f0c0', '#ffe27a']],
  hood: ['TRASH DAY', 'OOPS. SLIPPED', '#aab3c4', 'rain', 'flail', 1, ['#aab3c4', '#8a92a4'], .9],
  vegan: ['CARROT STORM', 'EAT YOUR VEGETABLES!', '#ff8a2f', 'rain', 'flail', 1, ['#ff8a2f', '#4f9e3a']],
  captain: ['DROP ANCHOR', 'WE PARK HERE', '#8fb0d0', 'drop', 'bounce', 2, ['#8fe0ff', '#ffffff']],
  tycoon: ['HE BOUGHT THE COURT', 'KEEP IT. I HAVE TWELVE', '#ffd23f', 'rain', 'grab', 0, ['#ffd23f', '#ffc02f'], .9],
  wizard: ['FIREBALLS, MANY', 'I MEANT TO DO THAT', '#ff7a2f', 'ring', 'flail', 1, ['#ff7a2f', '#ffd23f', '#e8463c'], .9],
  samba: ['CARNIVAL', 'NOBODY STANDS STILL!', '#ff4f9a', 'swarm', 'flail', 0, ['#ff4f9a', '#ffd23f', '#22a79a'], .7],
  jester: ['PIE O\'CLOCK', 'THIS ONE IS A CLASSIC', '#fff0c0', 'rain', 'grope', 1, ['#fff6e0', '#ffffff']],
  corsair: ['BROADSIDE', 'FIRE! NO, THE OTHER WAY!', '#ff8a2f', 'rain', 'flail', 1, ['#3a3f52', '#ff8a2f']],
  norse: ['LONGBOAT PARKING', 'MIND YOUR HEAD!', '#e8a860', 'drop', 'bounce', 2, ['#8fe0ff', '#a8622e'], .9],
  astro: ['SPLASHDOWN', 'THAT WAS NOT MY SATELLITE', '#8fe0ff', 'drop', 'bounce', 2, ['#ffd23f', '#ff7a2f'], .9],
  sage: ['A GOOD QUESTION', 'IF IT LANDS, DID IT FLY?', '#e0c4f0', 'wall', 'sad', 0, ['#e0c4f0', '#ffffff']],
  flapper: ['POWDER ROOM', 'FRESHEN UP, DARLING', '#ffd9e8', 'cloud', 'cough', 2, ['#ffe3ee', '#ffffff', '#ffd0e0']],
  sax: ['BLUE NOTES', 'FEEL IT, MAN', '#8fb0ff', 'ring', 'sad', 1, ['#8fb0ff', '#c9a0ff'], 1.1],
  director: ['REEL TROUBLE', 'AGAIN! FROM THE LEFT!', '#aab3c4', 'rain', 'flail', 1, ['#aab3c4', '#22242e'], .9],
  chefbike: ['TOO MUCH PEPPER', 'SAY WHEN. TOO LATE', '#c9b8a8', 'cloud', 'cough', 1, ['#4a3f3a', '#8a8078', '#c9b8a8']],
  napo: ['ARTILLERY', 'BRING UP THE BIG ONE!', '#ffd23f', 'drop', 'bounce', 1, ['#ffd23f', '#3a6fe8', '#e8463c'], .9],
  stefano: ['ROLL INITIATIVE', 'YOU FAIL. SORRY. DICE', '#ff5a6a', 'rain', 'flail', 1, ['#e8463c', '#ffd23f']],
  peter: ['FLAT PACK', 'STEP ONE: LIE DOWN', '#e0c090', 'drop', 'bounce', 1, ['#c9a070', '#e0c090'], .9],
  henry: ['TINY INVASION', 'FOR THE TINY EMPIRE!', '#7cc24e', 'swarm', 'flail', 1, ['#e8463c', '#3a6fe8'], .9],
  marco: ['DOUBLE ESPRESSO', 'NOW YOU ARE AWAKE', '#c98a52', 'rain', 'flail', 1, ['#6b3f20', '#ffffff'], 1.1],
  dru: ['SHARP NOTES', 'FORTISSIMO!', '#ff5a6a', 'ring', 'flail', 1, ['#e8463c', '#ffd23f'], 1.1],
  christian: ['BUNNY LEGION', 'BEHOLD! FLUFFIER!', '#ffffff', 'swarm', 'flail', 1, ['#ffffff', '#ffb0d4'], 1.1],
  woman: ['INNER TUBE', 'ON YOUR LEFT. AND RIGHT', '#22c7a0', 'wrap', 'tape', 0, ['#33363f', '#22c7a0']],
  man: ['ENERGY GEL', 'BROWN ONE', '#a8703a', 'wrap', 'tape', 0, ['#a8703a', '#d9a05a']],
  other: ['GLITTER', 'FOREVER AND EVER', '#ff8ae0', 'cloud', 'cough', 2, ['#ff4f9a', '#ffd23f', '#4de1ff', '#9be564']],
  ciro: ['PIZZA FOR TWELVE', 'EAT IT WHILE IT IS HOT!', '#ff6a4a', 'rain', 'grab', 1, ['#d8402a', '#fff6e0']],
  nina: ['A PIECE OF ROME', 'WE HAVE PLENTY', '#e9edf5', 'drop', 'bounce', 2, ['#e9edf5', '#c9d0dd']],
  ambrogio: ['ACTION ITEMS', 'LET US ALIGN ON THIS', '#ffe27a', 'ring', 'grope', 1, ['#ffe27a', '#ff9ac8', '#9be564']],
  nonna: ['THE SLIPPER', 'IT KNOWS WHERE YOU ARE', '#ff8ac0', 'swarm', 'flail', 1, ['#8f4f86', '#ffb0d4']],
  irma: ['RED TAPE', 'FORM FIRST. THEN HITTING', '#ff5a5a', 'wrap', 'tape', 0, ['#c4372f', '#e8463c']],
  gino: ['THE WAITING LINE', 'TAKE A SEAT. TAKE TWO', '#8ab4ff', 'rain', 'sad', 0, ['#3a6fe8', '#cfd6e6'], .8],
};
export const MORE_POW = {};
for (const id in P) { const [n, x, c, how, mode, i, p, s] = P[id]; MORE_POW[id] = { n, x, c, hit(k) { k.op.mode = mode; if (mode === 'sad') k.op.slow = .4; FX[how](k, { id, i, p, s }); } }; }
