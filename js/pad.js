/* THE CONTROLLER (Xbox layout, the browser's "standard" mapping).
   A button stands for a real key place, per game (SP below), so a game never knows who pressed: core.js sends it down the same road as the keyboard.
   The house rules: left stick and D-pad move you, A is the main act (RT too), B X Y are the special moves, LB and RB are left and right foot, hand or paddle, MENU pauses.
   On menus: A yes, B back, LB RB the tabs, Y anybody, MENU start.
   While a controller is in use (pad.on) every key on the screen shows its button instead: gl() draws one, name() says it in plain letters.
   A new game without a line here gets stick = WASD, A and RT = SPACE, and that is often enough. */
const NAMES = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'VIEW', 'MENU', 'LS', 'RS', 'DU', 'DD', 'DL', 'DR'];
const LRm = { LL: 'KeyA', LR: 'KeyD', DL: 'KeyA', DR: 'KeyD' }, UDm = { LU: 'KeyW', LD: 'KeyS', DU: 'KeyW', DD: 'KeyS' }, MV = { ...LRm, ...UDm }, ARR = { LL: 'ArrowLeft', LR: 'ArrowRight', LU: 'ArrowUp', LD: 'ArrowDown', DL: 'ArrowLeft', DR: 'ArrowRight', DU: 'ArrowUp', DD: 'ArrowDown' };
const GO = { A: 'Space', RT: 'Space' }, FEET = { A: 'Space', LB: 'KeyA', RB: 'KeyD', LT: 'KeyA', RT: 'KeyD' }, FISTS = { X: 'ArrowLeft', A: 'ArrowDown', Y: 'ArrowUp', B: 'ArrowRight', RB: 'Space', RT: 'Space' };
const BASE = { ...MV, ...GO };
/* m: button -> key place; show: which button to draw for a key that has several; line: another line of keys at the bottom; how: other rules on the start card, by number ([A] draws a button, [L] the stick, [D] the D-pad) */
const SP = {
  milk: { m: { ...GO, ...UDm, B: 'KeyS' }, line: [/W, SPACE: JUMP/, 'SPACE: JUMP'], how: { 1: 'A leg <b>low on the floor</b>: jump with [A]. A leg at <b>belt height</b>: slide with [B]. <i>No leg</i>: do nothing at all. ([L] up and down works too.)' } },
  flop: { m: GO }, toot: { m: GO }, chop: { m: GO }, donk: { m: GO },
  noon: { m: GO, how: { 1: 'A jam gun? [A] <b>TO SHOOT</b>, before the ring closes. A pie? <i>Keep your thumb still.</i>' } },
  corn: { m: { ...GO, ...LRm } }, rope: { m: { ...GO, ...LRm } }, egg: { m: { ...GO, ...LRm } }, stax: { m: { ...GO, ...LRm } }, slap: { m: { ...GO, ...LRm }, how: { 1: 'Each one says what to do before it starts. You only need [A], and [L] for the turkey and the llama.' } },
  birdie: { m: { ...GO, ...LRm }, how: { 1: 'Hold [L] <b>left</b> or <b>right</b> before the hit to place it: longer goes farther. Hit it where they are not.' } },
  haul: { m: { ...GO, ...LRm, DD: 'KeyS', X: 'ArrowLeft', LB: 'ArrowLeft', B: 'ArrowRight', RB: 'ArrowRight' }, how: { 0: '[L] to line it up. [X] and [B] (or [LB] [RB]) to turn it either way. [A] to load it.' } },
  barn: { m: BASE, how: { 0: '[L] to run. You drag a <i>chalk line</i>.' } },
  cats: { m: BASE, how: { 0: '[L] to sneak. Grab cats, drop them at the truck.', 1: 'When Miss Opal\'s <b>flashlight</b> hits you, <b>let go of the stick</b> before her eyes are wide open.' } },
  duck: { m: BASE, line: [/.*/, 'STICK: AIM &nbsp; SPACE: PLUNGE'], how: { 1: '[L] to aim, [A] or [RT] to plunge. <b>Three plungers</b> each time.' } },
  shear: { m: { ...BASE, X: 'Digit1', Y: 'Digit2', B: 'Digit3' }, line: [/.*/, 'STICK: MOVE &nbsp; HOLD SPACE: CUT &nbsp; 1, 2, 3: SMALL, MIDDLE, BIG BLADE'], how: { 1: '[L] moves the clippers. Hold [A] or [RT] to cut.', 4: 'Pick a <b>BLADE</b> with [X] [Y] [B]: small is neat, big is fast but makes her mad sooner.' } },
  kebab: { m: { ...GO, ...UDm }, how: { 0: '[L] up and down: point the blade.' } },
  plane: { m: { ...BASE, LB: 'ArrowLeft', RB: 'ArrowRight' }, how: { 0: '[L] to fly. She levels out by herself.', 1: 'Hold [LB] or [RB] to tip her on edge: <i>narrow gaps</i> on edge, <i>low gaps</i> level. A quick tap is a barrel roll.' } },
  hurd: { m: { ...GO, B: 'KeyS', LD: 'KeyS', DD: 'KeyS' }, how: { 1: 'Some are <b>too tall</b> and some <b>kick</b>: <b>SLIDE</b> with [B] or [L] down, right under them.' } },
  sack: { m: { A: 'ArrowUp', RT: 'ArrowUp' }, how: { 0: '<b>HOLD</b> [A]: the longer you hold, the longer the jump.' } },
  hurl: { m: { ...GO, ...LRm, Y: 'KeyW' }, how: { 1: '[L] turns you. <b>Hold</b> [A]: the arc reaches farther and comes back. <i>Let go when it turns green.</i>', 3: 'Your <b>tummy</b> fills up as you spin. Full? [Y] to <b>HURL</b>, and sweep it across the lot of them.' } },
  bull: { m: { ...LRm, A: 'Space', Y: 'ArrowUp', B: 'ArrowDown' }, how: { 0: 'Left thumb, [L]: lean to keep the marker in the <i>green</i>. That\'s staying on.', 1: 'Steady? <b>HOLD</b> a trick until its bar fills. Right thumb: [Y] stand up. [B] hang off his side. [A] headstand.' } },
  trail: { m: { ...LRm, RT: 'KeyW', A: 'KeyW', LT: 'Space', B: 'Space' }, show: { KeyW: 'RT', Space: 'LT' }, how: { 0: 'You back up by yourself. [L]: turn the steering wheel.', 2: 'All folded up? Hold [RT] to pull ahead and try again. [LT]: brake.' } },
  flap: { m: { A: 'Space', RT: 'Space', ...ARR }, show: { ArrowLeft: 'DL', ArrowRight: 'DR', ArrowUp: 'DU', ArrowDown: 'DD' }, how: { 1: 'In the air: every direction on [D] or [L] is a dive move. Mix them up.' } },
  suds: { m: { ...GO, ...UDm, X: 'ArrowLeft', B: 'ArrowRight' }, line: [/SPACE, LEFT: BEER/, 'SPACE: BEER'], how: { 0: '[L] up and down to change bars.', 1: 'Slide what they\'re hollerin\' for: [A] beer, [B] grub.' } },
  /* left, right, left, right: one finger of each hand, never one thumb on its own */
  leap: { m: { ...LRm, ...FEET } }, tub: { m: { ...LRm, ...FEET } }, skil: { m: { ...LRm, ...GO, LB: 'KeyA', RB: 'KeyD', LT: 'KeyA' } },
  relay: { m: { ...LRm, ...FEET }, how: { 1: '<b>HORSE, HOG:</b> [LB], [RB] in turn, when the <i>ring closes</i>. <b>GOOSE:</b> [LB], [RB] flap up, wait to sink. <i>Follow the corn</i>.', 2: '<b>SNAKE:</b> <b>hold</b> [LB], then [RB], from one <i>green lane</i> to the other.' } },
  vault: { m: { ...LRm, ...FEET } },
  mount: { m: { ...LRm, A: 'Space', LB: 'ArrowLeft', LT: 'ArrowLeft', RB: 'ArrowRight', RT: 'ArrowRight', Y: 'ArrowUp' }, show: { KeyA: 'LL', KeyD: 'LR' }, how: { 1: 'Run: [LB] [RB] [LB] [RB] in turn. Stomp each print <i>as it slides under the foot</i>. In step you fly, out of step you dawdle.', 3: 'Good steps fill the ring round the face. Full? [Y] lets the <i>power</i> loose. Hammer too fast and it <i>sulks</i>.' } },
  silo: { m: { ...ARR, LU: '', LD: '', DU: '', DD: '', LB: 'KeyA', LT: 'KeyA', RB: 'KeyD', RT: 'KeyD' }, how: { 0: '[LB] then [RB]: up. [RB] then [LB]: down. [L] moves you over, and the silo turns: you can go all the way around.' } },
  gum: { m: { LB: 'KeyA', LT: 'KeyA', RB: 'KeyD', RT: 'KeyD', DL: 'KeyA', DR: 'KeyD', X: 'KeyS', A: 'Space', B: 'KeyW', Y: 'ArrowUp' }, how: { 0: '<b>CHEW:</b> [LB], [RB], [LB], [RB]. Keep the gum string in the <i>green</i>. The green keeps climbing, so <b>speed up</b>. Too slow and the gum goes hard, too fast and you bite your tongue.', 3: '[Y] pinches it off to keep your size. Pop it and you get nothin\'. Best of three.' } },
  /* four strings, four fingers: every pair can be played */
  banjo: { m: { LT: 'KeyA', LB: 'KeyS', RB: 'KeyD', RT: 'KeyF', DL: 'KeyA', DR: 'KeyS', X: 'KeyD', B: 'KeyF' }, show: { KeyA: 'LT', KeyS: 'LB', KeyD: 'RB', KeyF: 'RT' }, how: { 0: '[LT] [LB] [RB] [RT] are the four strings, left to right. <i>Gray notes play themselves.</i> <b>Colored notes are yours:</b> hit the button as the note reaches the ring. (D-pad left, right and [X] [B] work too.)', 2: '<b>Joined by a bar:</b> both buttons at once. A tail: <b>keep the button down</b> until it runs out.' } },
  arm: { m: { A: 'KeyW', RT: 'KeyW', ...ARR, LD: '', DD: '', X: 'ArrowLeft', Y: 'ArrowUp', B: 'ArrowRight' }, show: { ArrowLeft: 'DL', ArrowUp: 'DU', ArrowRight: 'DR' }, how: { 0: 'Right thumb: hammer [A] as fast as you can. ([RT] works too.)', 1: 'When a <i>big arrow</i> drops in they are up to somethin\'. Left thumb: <b>hit that way</b> on [D] or [L] before its circle closes. Quicker hits harder. <b>Two arrows?</b> Hit both: [X] [Y] [B] are left, up and right too.' } },
  tooth: { m: { ...MV, ...FISTS }, how: { 0: 'You take turns. They wind up and <b>freeze</b>. Look at the pose: <i>what is coming?</i> Then pick your move: [X] [A] [Y] [B] or [RB], one button a card.', 3: 'When a punch lands: <b>HAMMER THE BUTTONS</b>, any of them. <i>Every press is another punch</i>. Fill the bar for a <b>FINISHER</b> and a <b>new card</b>, some only your fighter has. Watch out: they throw <i>two or three in a row</i> and <i>swing right back</i>, so be quick. Knock out <i>every tooth and every hat</i>.' } },
  box: { m: { ...MV, ...FISTS, LT: 'KeyW', LB: 'KeyS' }, show: { KeyW: 'LU', KeyS: 'LD', KeyA: 'LL', KeyD: 'LR' }, how: { 0: 'Real punches, real time. <b>Left thumb keeps your teeth</b>, on [L]: up blocks and down ducks as long as you hold it, left steps back, right dodges. ([LT] blocks and [LB] ducks too.)', 2: '<b>Right thumb takes theirs</b>: [X] jab, [A] belly (when their gloves are up), [B] haymaker (busts a guard), [Y] uppercut (when they wobble).', 3: 'Hits fill the <b>FART METER</b>. Full? You get a card: [RB], then <i>hammer any button</i>. Try [X] [X] [B] or [A] [A] [Y].' } },
  cata: { m: { ...BASE, X: 'KeyX' }, line: [/\bS: (POWER|HOP)/, 'X: $1'] },
};
export const pad = { on: false, x: 0, y: 0, ry: 0, b: {}, swap: [], gone: null, here: null, sp: { m: BASE }, kind: '' };
/* which game's buttons count from now on */
export const use = id => { pad.sp = SP[id] || { m: BASE }; };
const set = on => { if (pad.on === on) return; pad.on = on; document.body.classList.toggle('pad', on); for (const f of pad.swap) f(on); };
/* somebody took the keyboard, the mouse or the glass */
for (const t of ['keydown', 'pointerdown']) addEventListener(t, e => { if (e.isTrusted) set(false); }, true);

/* ---- reading it ---- */
let last = -1, odd = false; const DEAD = .22, dir = {};
const list = () => { try { return [...navigator.getGamepads()].filter(g => g && g.connected !== false); } catch (e) { return []; } };
const down = (g, i) => { const b = g.buttons[i]; return !!b && (b.pressed || b.value > .35); };
const busy = g => g.buttons.some((b, i) => i < 16 && down(g, i)) || g.mapping === 'standard' && Math.hypot(g.axes[0] || 0, g.axes[1] || 0) > .6;
/* the buttons that are down right now; the one that was touched last counts, if there are two */
export function read() {
  const L = list(); if (!L.length) { if (last >= 0) lose(); return null; }
  let g = L.find(g => g.index === last); const n = L.find(g => busy(g)); if (n && (!g || !busy(g))) g = n; if (!g) { if (last >= 0) lose(); return null; }
  if (g.index !== last) { last = g.index; pad.kind = g.mapping; if (g.mapping !== 'standard' && !odd) { odd = true; pad.here && pad.here(true); } else pad.here && pad.here(false); }
  if (busy(g)) set(true);
  const b = {}; NAMES.forEach((k, i) => { b[k] = down(g, i); });
  let x = g.axes[0] || 0, y = g.axes[1] || 0, l = Math.hypot(x, y); if (l < DEAD) x = y = 0; else { const k = Math.min(1, (l - DEAD) / (.92 - DEAD)) / l; x *= k; y *= k; } pad.x = x; pad.y = y; pad.ry = Math.abs(g.axes[3] || 0) > DEAD && g.mapping === 'standard' ? g.axes[3] : 0;
  /* the stick as four buttons: in where it is clearly tilted, out a little later, and only its strongest way where up and sideways mean different things */
  const four = pad.menu || pad.sp.m.LU && pad.sp.m.LL; for (const [k, v, o] of [['LL', -x, y], ['LR', x, y], ['LU', -y, x], ['LD', y, x]]) dir[k] = b[k] = v > (dir[k] ? .32 : .5) && !(four && Math.abs(o) > v * (dir[k] ? 1.35 : 1)); pad.b = b; return b;
}
function lose() { last = -1; pad.x = pad.y = pad.ry = 0; const was = pad.on; set(false); pad.b = {}; if (was && pad.gone) pad.gone(); }
/* a shake in the hands, where the browser can */
let quiet = 0; export function rumble(a) { const t = performance.now(); if (!pad.on || a < .05 || t < quiet) return; const g = list().find(g => g.index === last), v = g && g.vibrationActuator; if (!v || !v.playEffect) return; quiet = t + 70; try { const p = v.playEffect('dual-rumble', { duration: 90 + Math.min(260, a * 420), strongMagnitude: Math.min(.9, a * 1.3), weakMagnitude: Math.min(.7, .15 + a) }); if (p && p.catch) p.catch(() => { }); } catch (e) { } }

/* ---- what it looks like ---- */
const ORD = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'LL', 'LR', 'LU', 'LD', 'DL', 'DR', 'DU', 'DD'];
/* the button that stands for a key place; twin: another key that does the same */
export const btn = (code, twin = []) => { const { m, show } = pad.sp; if (show && show[code]) return show[code]; for (const c of [code, ...twin]) { const k = ORD.find(k => m[k] === c); if (k) return k; } return ''; };
const AR = { L: '\u25C0', R: '\u25B6', U: '\u25B2', D: '\u25BC' }, ROT = { U: 0, R: 90, D: 180, L: 270 };
export const name = k => /^[LD][LRUD]$/.test(k) ? AR[k[1]] : k === 'L' ? 'STICK' : k;
const cross = a => `<svg viewBox="0 0 20 20"><path d="M7 1h6v6h6v6h-6v6H7v-6H1V7h6z" fill="currentColor" opacity="${a ? .4 : 1}"/>${a ? `<path d="M7 1h6v7l-3 3l-3-3z" fill="currentColor" transform="rotate(${ROT[a]} 10 10)"/>` : ''}</svg>`, MENU = '<svg viewBox="0 0 20 20"><path d="M4 6h12M4 10h12M4 14h12" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>';
const look = { A: 'gA', B: 'gB', X: 'gX', Y: 'gY', MENU: 'gm', D: 'gd', L: 'gl' };
export const skin = k => 'gp ' + (look[k] || (/^D/.test(k) ? 'gd' : /^L[LRUD]$/.test(k) ? 'gl' : 'gs'));
export const ink = k => k === 'MENU' ? MENU : k === 'D' ? cross() : /^D[LRUD]$/.test(k) ? cross(k[1]) : /^L[LRUD]$/.test(k) ? `L<u class="w${k[1]}">${AR[k[1]]}</u>` : k;
export const gl = k => `<i class="${skin(k)}">${ink(k)}</i>`;
/* rules with [A] in them */ export const drawn = t => t.replace(/\[([A-Z]{1,4})\]/g, (_, k) => gl(k));
/* an event's own words for the keyboard, told for the controller */
export const rules = (id, keys) => { const o = (SP[id] || {}).how || {}; use(id); return keys.map((q, i) => o[i] || q); };
export const line = t => { const r = pad.sp.line; if (r) t = t.replace(r[0], r[1]); return t.replace(/WASD OR MOUSE|WASD/g, 'STICK').replace(/ OR MOUSE/g, ''); };
