// Phone notifications. The key pair is made on this phone; the code goes into the PUSH_PHONES secret on GitHub.
import { ls } from '../lib/format.js';
const KEY = 'sarkifeny-push1';
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const enc = o => 'SF1.' + b64(new TextEncoder().encode(JSON.stringify(o)));
const dec = c => JSON.parse(atob(c.slice(4).replace(/-/g, '+').replace(/_/g, '/')));
const worker = 'serviceWorker' in navigator ? navigator.serviceWorker.register('sw.js').catch(e => (console.warn(e), null)) : Promise.resolve(null);
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
const home = navigator.standalone === true || matchMedia('(display-mode:standalone)').matches;
export function blocked() {
  if (ios && !home) return 'iPhone-on előbb tedd ki az oldalt a főképernyőre (Megosztás, majd Főképernyőhöz adás), és onnan nyisd meg.';
  if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) return 'Ez a böngésző nem tud értesítést fogadni.';
  return null;
}
export async function current() {
  if (blocked()) return null;
  const s = await (await worker)?.pushManager.getSubscription(), c = ls.get(KEY);
  if (!s || !c || c.endpoint !== s.endpoint || Notification.permission !== 'granted') return null;
  const o = dec(c.code); if (o.k !== 4) { o.k = 4; c.code = enc(o); ls.set(KEY, c); } // codes made before the KP rule
  return c.code;
}
export async function turnOn() {
  if (await Notification.requestPermission() !== 'granted') throw Error('Az értesítés nincs engedélyezve. A telefon beállításaiban, az Értesítéseknél tudod bekapcsolni.');
  if (!await worker) throw Error('Nem sikerült bekapcsolni. Próbáld újra később.');
  const r = await navigator.serviceWorker.ready; await (await r.pushManager.getSubscription())?.unsubscribe();
  const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']);
  const pub = await crypto.subtle.exportKey('raw', k.publicKey), { d } = await crypto.subtle.exportKey('jwk', k.privateKey);
  const s = (await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: new Uint8Array(pub) })).toJSON();
  const code = enc({ s: { endpoint: s.endpoint, keys: s.keys }, p: b64(pub), d, k: 4 });
  ls.set(KEY, { endpoint: s.endpoint, code }); return code;
}
export async function turnOff() { await (await (await worker)?.pushManager.getSubscription())?.unsubscribe(); try { localStorage.removeItem(KEY); } catch { /* blocked */ } }
