import { getMoonIllumination, getMoonPosition } from 'suncalc';
const NAMES = ['Újhold', 'Növő holdsarló', 'Első negyed', 'Növő hold', 'Telihold', 'Fogyó hold', 'Utolsó negyed', 'Fogyó holdsarló'];
export function moon(p, now = Date.now()) {
  const { fraction, phase } = getMoonIllumination(new Date(now));
  const up = t => getMoonPosition(new Date(t), p.lat, p.lon).altitude > 0.1; // degrees in suncalc 2
  let rise = null, set = null, was = up(now); const isUp = was;
  for (let t = now; t < now + 48 * 36e5 && !(rise && set); t += 3e5) { const u = up(t); if (u && !was) rise ??= t; if (!u && was) set ??= t; was = u; }
  return { fraction, phase, name: NAMES[Math.round(phase * 8) % 8], rise, set, isUp };
}
