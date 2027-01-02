import { Cloud, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSnow, CloudSun, CloudHail, Moon, Sun } from 'lucide-react';
import { S } from '../services/live.js';
import { cloudWord } from '../lib/format.js';
export function sky(h) {
  const c = (h.sym || '').replace(/_.*/, '');
  if (c.includes('thunder')) return ['Zivatar', CloudLightning]; if (c.includes('sleet')) return ['Havas eső', CloudHail];
  if (c.includes('snow')) return ['Havazás', CloudSnow]; if (c.includes('rain')) return ['Eső', CloudRain]; if (c === 'fog') return ['Köd', CloudFog];
  return [cloudWord(h.c), null];
}
export default function WxIcon({ h, place, className }) {
  const [label, I0] = sky(h), day = S.sunAlt(h.t, place) > -.83, I = I0 || (h.c < 25 ? (day ? Sun : Moon) : h.c < 70 ? (day ? CloudSun : CloudMoon) : Cloud);
  return <I className={className} strokeWidth={1.6} role="img" aria-label={label} color={I === Sun || I === Moon ? 'var(--sun)' : 'var(--wx)'} />;
}
