const n = (x, d = 0) => new Intl.NumberFormat('hu-HU', { maximumFractionDigits: d, minimumFractionDigits: d }).format(x).replace('-', '−');
export const num = n;
export const deg = t => `${n(Math.round(t) || 0)} °C`;
export const fmt = (t, tz, o) => new Intl.DateTimeFormat('hu-HU', { timeZone: tz, ...o }).format(t);
export const hm = (t, tz) => fmt(t, tz, { hour: '2-digit', minute: '2-digit' });
export const hour = (t, tz) => +new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', hourCycle: 'h23' }).format(t);
export const dayHm = (t, tz) => `${fmt(t, tz, { weekday: 'long' })} ${hm(t, tz)}`;
export const coord = p => `${n(Math.abs(p.lat), 2)}° ${p.lat < 0 ? 'd' : 'é'}. sz., ${n(Math.abs(p.lon), 2)}° ${p.lon < 0 ? 'ny' : 'k'}. h.`;
export const km = (a, b) => { const r = Math.PI / 180; return 6371 * Math.hypot((a.lat - b.lat) * r, (a.lon - b.lon) * r * Math.cos((a.lat + b.lat) / 2 * r)); };
export const ls = {
  get(k) { try { return JSON.parse(localStorage[k] || 'null'); } catch { return null; } },
  set(k, v) { try { localStorage[k] = JSON.stringify(v); } catch { /* full or blocked */ } },
};
// Wind chill, valid at 10 °C or less and above 4.8 km/h; otherwise the air temperature.
export const feels = (t, ms) => { const v = (ms || 0) * 3.6; return t <= 10 && v > 4.8 ? 13.12 + .6215 * t - 11.37 * v ** .16 + .3965 * t * v ** .16 : t; };
// Two-letter country code to its flag.
export const flag = cc => /^[A-Z]{2}$/.test(cc || '') ? String.fromCodePoint(...[...cc].map(c => 127397 + c.charCodeAt(0))) : '';
export const cloudWord = c => c < 25 ? 'Tiszta ég' : c < 60 ? 'Részben felhős' : c < 85 ? 'Felhős' : 'Nagyon felhős';
