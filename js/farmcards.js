/* THE ANIMAL CARDS of the Truck Pull Catapult (ev_cata.js): every animal but the armadillo is won; simple ones stay for good, of the SUPER ones one card = one launch.
   const A = album(k => a fresh animal); A.pic(k) = its photo (made once, then kept for good); A.card(k, { name, n, ico, cls, i, of }) = the html of one card; draw(owned) = which super card you win: the one you have the fewest of */
import { studio } from './cardart.js';
export const SUPER = ['cow', 'hens', 'hog', 'moose'], isSuper = k => SUPER.includes(k);
/* c = colour behind it, r = how it is turned, k = how close the camera comes */
const LOOK = { goats: ['#ff7a4a', .75], digger: ['#d9822f', .6], skunk: ['#a8e04a', .7], sheep: ['#3f9fe0', .7], beaver: ['#2fae8f', .6], rooster: ['#4a7ae0', .8], possum: ['#c25a9a', .65], dillo: ['#e0a02f', .75], geese: ['#2fa8c0', .8], llama: ['#f07a9a', .7], mule: ['#7a8ae8', .7], cow: ['#e8463c', .7], hens: ['#ff8a1f', .75], hog: ['#d83fa8', .3, .98], moose: ['#3a5ad8', .65] }, PICS = {};
export const draw = own => { const m = Math.min(...SUPER.map(k => own[k] || 0)), L = SUPER.filter(k => (own[k] || 0) === m), k = L[Math.random() * L.length | 0]; own[k] = Math.min(9, m + 1); return k; };
export const album = mk => {
  let st = null; const pic = k => { if (!PICS[k]) { st = st || studio({ id: 'earl' }, () => null); const [c, r, z = .9] = LOOK[k]; PICS[k] = st.photo(mk(k), c, { rot: [.12, r, 0], k: z, hot: SUPER.includes(k) }).toDataURL('image/png'); } return PICS[k]; };
  return { pic, gone() { if (st) st.gone(); st = null; },
    card: (k, o) => { const s = SUPER.includes(k), m = ((o.of || 1) - 1) / 2, d = (o.i || 0) - m; return `<div class="ccard ${s ? 'sup' : 'reg'} ${o.cls || ''}" data-l="${k}" style="--r:${(d * (s ? 2.4 : 1.7)).toFixed(2)}deg;--y:${(d * d * .55).toFixed(2)};--d:${(o.i || 0) * .7}s"><span class="fr"><span class="ph" style="background-image:url(${pic(k)})"></span><b${o.name.length > 5 ? ' class="lg"' : ''}>${o.name}</b></span>${o.ico ? `<svg viewBox="-21 -21 42 42"><circle r="19" fill="#ffd23f" stroke="#141a3c" stroke-width="2.600"/>${o.ico}</svg>` : ''}${o.n ? `<u>${o.n}</u>` : ''}${o.lock ? '<em><svg viewBox="16 6 28 36"><path d="M22 22v-6q0 -8 8 -8t8 8v6" fill="none" stroke="#fff" stroke-width="4"/><rect x="18" y="21" width="24" height="19" rx="3" fill="#ffd23f" stroke="#141a3c" stroke-width="2"/></svg></em>' : ''}</div>`; } };
};
