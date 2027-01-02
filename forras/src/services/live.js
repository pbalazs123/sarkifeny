// One place for all live data. NOAA SWPC: space weather. MET Norway (Yr): weather. Open-Meteo: cloud map.
// The forecast rules are in ../../../core.js, shared with the notifier that runs on GitHub.
import '../../../core.js';
import { ls } from '../lib/format.js';
import { sampleSource } from './sample.js';
export const S = globalThis.Sarki;
export const DEMO = new URLSearchParams(location.search).has('minta');

const KEY = 'aurorafigyelo1', cache = DEMO ? {} : ls.get(KEY) || {}, flying = {};
let grid = null; // aurora oval: value at grid.v[(lat + 90) * 360 + lon]
const H = 36e5, LOCAL = { weather: 1 };
const idOf = (k, p) => LOCAL[k] ? `${k}@${p.lat.toFixed(2)},${p.lon.toFixed(2)}` : k;

async function json(url) { if (DEMO) return sampleSource(url); const r = await fetch(url, { signal: AbortSignal.timeout(20e3) }); if (!r.ok) throw Error(r.status); return r.json(); }

// Returns true when the value is fresh. Several callers share one request.
export function load(k, p) {
  const [url, every, parse] = S.sources(p)[k], id = idOf(k, p), c = cache[id];
  if (c && c.at <= Date.now() && Date.now() - c.at < every) return Promise.resolve(true);
  return flying[id] ??= json(url).then(j => {
    cache[id] = { at: Date.now(), d: parse(j) };
    for (const x in cache) if (x.includes('@') && Date.now() - cache[x].at > 24 * H) delete cache[x];
    if (!DEMO) ls.set(KEY, cache);
    return true;
  }, e => (console.warn(k, e), false)).finally(() => delete flying[id]);
}
export function loadOval() {
  if (grid && Date.now() - grid.at < 6e5) return Promise.resolve(true);
  return flying.oval ??= json(S.sources().oval[0]).then(j => {
    const v = new Uint8Array(181 * 360);
    for (const [lo, la, x] of j.coordinates) v[(la + 90) * 360 + (lo + 360) % 360] = x;
    grid = { at: Date.now(), t: Date.parse(j['Forecast Time']), v };
    return true;
  }).catch(e => (console.warn('oval', e), false)).finally(() => delete flying.oval);
}
export const oval = () => grid;
function ovalFor(p) {
  if (!grid) return null;
  let over = 0, north = 0; const la0 = Math.floor(p.lat), lo0 = Math.round(p.lon);
  for (let la = la0; la <= Math.min(90, la0 + 4); la++) for (let d = -3; d <= 3; d++) {
    const x = grid.v[(la + 90) * 360 + (lo0 + d + 720) % 360];
    if (la === la0) over = Math.max(over, x); else north = Math.max(north, x);
  }
  return { d: { t: grid.t, over, north } };
}
export function forecast(p, n = 72) {
  const D = { weather: cache[idOf('weather', p)], oval: ovalFor(p) };
  for (const k of ['kpNow', 'bz', 'speed', 'kpFc']) D[k] = cache[k];
  const s = S.state(D, p, Date.now(), n), wx = D.weather?.d || [], kp = D.kpFc?.d || [];
  for (const h of s.hours) { // beyond two days the weather comes in 6-hour steps
    const i = wx.findLastIndex(x => x.t <= h.t), a = wx[i], b = wx[i + 1];
    if (a && b && b.t - a.t > H) { const f = (h.t - a.t) / (b.t - a.t); h.temp = a.temp + (b.temp - a.temp) * f; h.c = a.c + (b.c - a.c) * f; }
    h.w = a?.w; h.sym = a?.sym;
  }
  const next = kp.filter(x => x.t > Date.now() && x.t < Date.now() + 24 * H);
  return { ...s, kpPeak: next.length ? next.reduce((a, b) => b.v > a.v ? b : a) : null, kpMeasured: cache.kpNow?.d && Date.now() - cache.kpNow.d.t < .75 * H };
}

// Cloud grid for the map: Northern Europe, one request an hour.
export const CLOUD = { la0: 53, dla: 3, nla: 7, lo0: -25, dlo: 5, nlo: 13 };
export async function loadClouds() {
  const c = cache.clouds; if (c && Date.now() - c.at < H) return c.d;
  const la = [], lo = []; for (let i = 0; i < CLOUD.nla; i++) for (let j = 0; j < CLOUD.nlo; j++) { la.push(CLOUD.la0 + i * CLOUD.dla); lo.push(CLOUD.lo0 + j * CLOUD.dlo); }
  return flying.clouds ??= json(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=cloud_cover`).then(j => {
    cache.clouds = { at: Date.now(), d: j.map(x => x.current.cloud_cover) }; if (!DEMO) ls.set(KEY, cache); return cache.clouds.d;
  }).catch(e => (console.warn('clouds', e), c?.d || null)).finally(() => delete flying.clouds);
}
