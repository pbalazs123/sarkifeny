import { S } from '../services/live.js';
// Sky colours by the sun's height in degrees: [height, top, middle, horizon]. Between two rows they blend,
// so dawn and dusk pass gradually; only the text colours switch, at sunrise and sunset.
const NIGHT = [[-14, [5, 8, 20], [8, 13, 32], [11, 16, 38]], [-7, [9, 15, 40], [28, 30, 72], [70, 48, 96]], [-.83, [20, 30, 70], [70, 52, 104], [158, 88, 92]]];
const DAY = [[-.83, [150, 188, 226], [244, 214, 190], [255, 196, 140]], [6, [150, 200, 240], [200, 226, 247], [255, 232, 200]], [20, [140, 197, 243], [188, 222, 249], [226, 241, 253]]];
function blend(rows, a) {
  const i = Math.max(0, Math.min(rows.length - 2, rows.findLastIndex(r => r[0] <= a))), [x, y] = [rows[i], rows[i + 1]], t = Math.max(0, Math.min(1, (a - x[0]) / (y[0] - x[0])));
  return [1, 2, 3].map(k => `rgb(${x[k].map((v, n) => Math.round(v + (y[k][n] - v) * t))})`);
}
export default function Sky({ place, now, day }) {
  const alt = S.sunAlt(now, place), [a, b, c] = blend(day ? DAY : NIGHT, alt);
  return <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ background: `linear-gradient(${a}, ${b} 55%, ${c} 88%)` }}>
    {day && <i className="absolute right-[9%] size-20 sm:size-32 rounded-full" style={{ bottom: `${9 + Math.min(1, Math.max(0, alt) / 50) * 56}%`, background: 'radial-gradient(#FFF6D6 30%, #FFD469 62%, #FFD46900 72%)', boxShadow: '0 0 90px 30px #ffe09a88' }} />}
  </div>;
}
export const Hills = () => <svg viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true" className="absolute bottom-0 pointer-events-none w-full h-24 sm:h-32"><path fill="var(--hill1)" d="M0 160V92l90-34 70 30 120-62 95 54 80-28 130 58 110-74 125 66 90-34 120 48 90-40 80 26v58z" /><path fill="var(--hill2)" d="M0 160v-38l140-22 150 30 160-34 190 36 170-30 180 28 210-24v54z" /></svg>;
