import { useEffect, useMemo, useState } from 'react';
import { load, loadOval, forecast } from '../services/live.js';
const visible = () => !document.hidden;
// Runs fn now, every minute while the page is visible, and when the phone comes back to it.
export function useMinute(fn, deps) {
  useEffect(() => {
    const run = () => visible() && fn(); run();
    const t = setInterval(run, 60e3); document.addEventListener('visibilitychange', run); addEventListener('online', run);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', run); removeEventListener('online', run); };
  }, deps); // eslint-disable-line
}
export function useAurora(place) {
  const [tick, bump] = useState(0), [offline, setOffline] = useState(false);
  const f = useMemo(() => forecast(place), [place.lat, place.lon, tick]);
  useMinute(() => {
    const show = () => bump(x => x + 1);
    Promise.all(['kpNow', 'bz', 'speed', 'kpFc', 'weather'].map(k => load(k, place))).then(ok => { show(); setOffline(!ok.some(Boolean)); return loadOval(); }).then(show);
  }, [place.lat, place.lon]);
  return { f, offline };
}
