/* The phone stays awake while an event is on (the user's wish): without it the screen goes dark in the slow moments, or while you read.
   1. The browser's own screen lock (navigator.wakeLock). It is lost every time the page is hidden and may be refused (battery saver, a frame that does not allow it), so it is asked for again: once a second after a loss, seldom after a refusal.
   2. Where that is missing, refused or known not to work (web apps on the iPhone's Home Screen before iOS 18.4, webkit.org/b/254545): a tiny silent film that plays in a corner; a phone does not sleep while a film is running. It needs a sound track, and a tap to start. Only as plan B, because it can stop somebody's own music.
   On menus, on pause and when nobody has touched anything for IDLE seconds the phone may sleep as usual. */
const IDLE = 240, UA = navigator.userAgent, apple = /iPhone|iPad|iPod/.test(UA) || /Macintosh/.test(UA) && navigator.maxTouchPoints > 1, ver = UA.match(/(?:OS |Version\/)(\d+)[._](\d+)/), home = navigator.standalone === true;
const broken = apple && home && ver && +ver[1] + ver[2] / 100 < 18.04, has = 'wakeLock' in navigator && !broken;
export const stir = () => { touched = performance.now(); };
let want = () => false, lock = null, asking = false, no = has ? 0 : Infinity, film = null, rolling = false, touched = performance.now();
const secs = () => performance.now() / 1000, on = () => !document.hidden && performance.now() - touched < IDLE * 1000 && !!want();
async function ask() {
  if (!has || lock || asking || secs() < no) return; asking = true;
  try { const l = await navigator.wakeLock.request('screen'); if (l.released) throw 0; lock = l; no = 0; l.addEventListener('release', () => { if (lock === l) lock = null; }); if (!on()) drop(); else still(); } catch (e) { if (!document.hidden) no = secs() + 15; }
  asking = false;
}
function drop() { const l = lock; lock = null; if (l) l.release().catch(() => { }); }
/* plan B; tap: we are inside a tap, the only moment a phone lets a film with sound start */
function roll(tap) {
  if (rolling || !film && !tap) return;
  if (!film) {
    film = document.createElement('video'); film.setAttribute('playsinline', ''); film.setAttribute('aria-hidden', 'true'); film.setAttribute('disableremoteplayback', ''); film.title = 'Mini-Game Playground'; film.tabIndex = -1; film.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1';
    for (const [f, t] of [['mp4', 'video/mp4'], ['webm', 'video/webm']]) { const s = document.createElement('source'); s.src = 'img/awake.' + f; s.type = t; film.append(s); }
    /* jumps back before the end, a film that stops lets go */ film.addEventListener('timeupdate', () => { if (film.currentTime > 9) film.currentTime = Math.random(); }); film.addEventListener('ended', () => { rolling = false; }); film.addEventListener('pause', () => { rolling = false; }); document.body.append(film);
  }
  rolling = true; const p = film.play(); if (p) p.catch(() => { rolling = false; });
}
function still() { if (film && rolling) film.pause(); rolling = false; }
function look(tap) { if (!on()) { drop(); still(); return; } ask(); if (!lock && secs() < no) roll(tap); }
export const state = () => lock ? 'lock' : rolling && film && !film.paused ? 'film' : 'none';
export function awake(f) {
  want = f; if (!matchMedia('(pointer: coarse)').matches && !('ontouchstart' in window)) { /* a computer: only the lock, never the film */ roll = () => { }; }
  for (const t of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, () => { touched = performance.now(); if (t !== 'pointerdown') look(true); }, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { touched = performance.now(); if (has) no = 0; } look(false); }); setInterval(() => look(false), 1000);
}
