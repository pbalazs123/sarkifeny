import Sky, { Hills } from './Sky.jsx';
import Curtain from './Curtain.jsx';
import { PlaceLine } from './Header.jsx';
import { S } from '../services/live.js';
import { hm, hour, num } from '../lib/format.js';

export function verdict(f, place) {
  const H = 36e5, tail = () => { const n = f.hours.find(h => h.d && h.t > f.now && h.t < f.now + 16 * H && h.l > Math.max(1, f.level || 0)); return n ? ` Jobb esély várható ${hour(n.t, place.tz)} óra körül.` : ''; };
  if (place.lat < 0) return ['Ezen a helyen nem tudunk becsülni', 'Az oldal az északi sarki fényt mutatja.'];
  if (f.level == null) return ['Most nincs elég friss adat', 'Próbáld újra pár perc múlva.'];
  const need = S.needKp(place);
  if (f.act === 0 && (need == null || need >= 5)) return ['Itt most nem valószínű a sarki fény', need == null ? 'Ezen a helyen szinte soha nem látszik.' : `Ide nagyon erős napvihar kell: legalább ${Math.ceil(need)}-${['', 'es', 'es', 'as', 'es', 'ös', 'os', 'es', 'as', 'es'][Math.ceil(need)]} KP-index. Most ${num(f.kp, 1)}.${tail()}`];
  if (!f.dark) return ['Most még túl világos van', 'Sarki fényt csak sötétben lehet látni.' + tail()];
  if (f.level === 3) return ['Nagyon jó esély a sarki fényre', 'Menj ki most, és nézz észak felé.'];
  if (f.level === 2) return ['Jó esély a sarki fényre', 'Érdemes kinézni észak felé, sötét helyről.'];
  if (f.act >= 2) return ['Lehet sarki fény, de felhős az ég', 'Ha csillagokat látsz, nézz észak felé.' + tail()];
  if (f.level === 1) return ['Kis esély a sarki fényre', 'Talán halványan látszik az ég alján, északon.' + tail()];
  return ['Nem valószínű a sarki fény', (f.act < 1 ? 'Most gyenge a naptevékenység.' : 'Túl felhős az ég, vagy nem elég erős a sarki fény.') + tail()];
}
export default function Hero({ f, place, offline, theme }) {
  const [big, sub] = verdict(f, place), pct = f.score == null || place.lat < 0 ? null : Math.min(95, Math.round(f.score * 100)); // never claims certainty
  return <section id="most" className="relative -mt-px min-h-[400px] sm:min-h-[460px] flex flex-col overflow-hidden">
    <Sky place={place} now={f.now} day={theme === 'day'} />
    {theme === 'night' && f.dark && <Curtain power={[.12, .4, .72, 1][f.act ?? 0]} />}
    <Hills />
    <div className="relative mx-auto w-full max-w-6xl px-4 pt-6 pb-32 sm:pb-40 flex-1 flex flex-col">
      <PlaceLine place={place} f={f} />
      <div className="mt-auto pt-10" aria-live="polite">
        <p className="wide glow font-[750] tnum leading-[.85] tracking-tight text-[clamp(6rem,30vw,12rem)]">{pct == null ? '–' : <>{pct}<span className="text-[.5em]">%</span></>}</p>
        <h1 className="mt-4 text-[1.75rem] sm:text-4xl leading-[1.1] font-[650] text-balance max-w-2xl">{big}</h1>
        <p className="mt-2 text-lg max-w-xl">{sub}</p>
        <p className="mt-2 text-[15px] text-mute">{offline ? 'Nincs kapcsolat. A korábbi adatokat látod.' : f.dataAt ? `Becslés, mérés ideje: ${hm(f.dataAt, place.tz)}. Percenként frissül.` : 'Az adatok betöltése folyamatban.'}</p>
      </div>
    </div>
  </section>;
}
