import { PLACES } from './places.js';
const plain = s => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/ø/gi, 'o').toLowerCase();
export const searchLocal = q => PLACES.filter(p => plain(p.name).includes(plain(q)));

export async function search(q, signal) {
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=hu&format=json`, { signal });
  if (!r.ok) throw Error(r.status);
  return ((await r.json()).results || []).map(x => ({ name: x.name, country: [x.admin1, x.country].filter(Boolean).join(', '), lat: +x.latitude.toFixed(2), lon: +x.longitude.toFixed(2), tz: x.timezone, cc: x.country_code }));
}

const ERR = { 1: 'A helymeghatározás nincs engedélyezve. A telefon beállításaiban tudod bekapcsolni.', 2: 'A helyzeted most nem állapítható meg. Próbáld újra a szabadban, vagy keress rá a városra.', 3: 'A helymeghatározás túl sokáig tartott. Próbáld újra.' };
export function locate() {
  return new Promise((ok, no) => {
    if (!navigator.geolocation) return no(Error('Ez a böngésző nem támogatja a helymeghatározást.'));
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => ok({ lat: +c.latitude.toFixed(2), lon: +c.longitude.toFixed(2), name: 'Saját helyem', country: '', tz: Intl.DateTimeFormat().resolvedOptions().timeZone, here: true }),
      e => no(Error(ERR[e.code] || ERR[2])), { enableHighAccuracy: false, maximumAge: 0, timeout: 12e3 });
  });
}
// Town name for a fresh device position only: the provider's fair-use rule bans stored or typed coordinates.
export async function nameOf(p) {
  try {
    const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${p.lat}&longitude=${p.lon}&localityLanguage=hu`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return p;
    const g = await r.json();
    return { ...p, name: g.city || g.locality || g.principalSubdivision || p.name, country: g.countryName || '', cc: g.countryCode };
  } catch { return p; }
}
