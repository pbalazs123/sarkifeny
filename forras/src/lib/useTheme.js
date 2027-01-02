import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useMinute } from './useAurora.js';
import { S } from '../services/live.js';
import { ls } from './format.js';
// 'day' while the sun is above the horizon at the chosen place, otherwise 'night'. -0.83 is the usual sunrise height.
const themeAt = p => S.sunAlt(Date.now(), p) > -.83 ? 'day' : 'night';
function paint(t) {
  document.documentElement.dataset.theme = t; ls.set('aurorafigyelo-tema', t);
  document.querySelector('meta[name=theme-color]').content = t === 'day' ? '#0F4479' : '#050814';
}
export function useTheme(place) {
  const [theme, set] = useState(() => themeAt(place)), cur = useRef(theme);
  useLayoutEffect(() => paint(cur.current), []);
  useMinute(() => {
    const t = themeAt(place); if (t === cur.current) return; cur.current = t;
    const swap = () => { paint(t); flushSync(() => set(t)); };
    document.startViewTransition && !document.hidden ? document.startViewTransition(swap) : queueMicrotask(swap);
  }, [place.lat, place.lon]);
  return theme;
}
