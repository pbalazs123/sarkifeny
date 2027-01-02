import { useMemo } from 'react';
import { Moon as MoonIcon, MoonStar } from 'lucide-react';
import WxIcon, { sky } from './WxIcon.jsx';
import { moon } from '../lib/moon.js';
import { cloudWord, deg, dayHm, feels, hm, num } from '../lib/format.js';
function MoonDisc({ phase, fraction }) { // lit part: half disc plus the terminator ellipse
  const r = 34, wax = phase < .5, rx = Math.abs(1 - 2 * fraction) * r, d = `M0 ${-r}A${r} ${r} 0 0 ${wax ? 1 : 0} 0 ${r}A${rx} ${r} 0 0 ${(fraction > .5) === wax ? 1 : 0} 0 ${-r}`;
  return <svg viewBox="-38 -38 76 76" className="size-20 shrink-0" aria-hidden="true"><circle r={r} fill="var(--moon)" /><path d={d} fill="var(--lit)" /></svg>;
}
export default function Weather({ f, place }) {
  const w = f.wx, m = useMemo(() => moon(place), [place.lat, place.lon, Math.floor(f.now / 6e5)]), next = f.hours.slice(0, 9).filter((_, i) => i % 2 === 0);
  return <div className="grid gap-4 md:grid-cols-3">
    <div className="glass p-5">{!w ? <p className="text-mute">Az időjárás most nem elérhető.</p> : <>
      <div className="flex items-center gap-4"><WxIcon h={{ ...w, t: f.now }} place={place} className="size-14" /><div><p className="wide text-4xl font-bold tnum">{deg(w.temp)}</p><p className="text-mute">Hőérzet: {deg(feels(w.temp, w.w))}</p></div></div>
      <p className="mt-3 text-[15px]">{sky(w)[0]}, szél {num((w.w || 0) * 3.6)} km/h</p>
      <ul className="mt-3 pt-3 border-t border-line/12 flex justify-between text-center text-[15px]">{next.map((h, i) => <li key={h.t}><p className="text-mute text-[13px]">{i ? hm(Math.floor(h.t / 36e5) * 36e5, place.tz) : 'Most'}</p><p className="tnum">{num(Math.round(h.temp) || 0)}°</p></li>)}</ul></>}</div>
    <div className="glass p-5"><h3 className="text-mute">Felhőtakaró</h3><p className="mt-1 wide text-4xl font-bold tnum">{w ? Math.round(w.c) + '%' : '–'}</p>
      <div className="mt-4 h-3 rounded-full bg-emerald/80 overflow-hidden" role="img" aria-label={w ? `Az ég ${Math.round(100 - w.c)} százaléka tiszta` : 'Nincs adat'}><div className="h-full bg-[#7c88ab]" style={{ width: (w?.c ?? 100) + '%' }} /></div>
      <div className="mt-1.5 flex justify-between text-[13px] text-mute"><span>Felhő</span><span>Tiszta ég</span></div>
      <p className="mt-3 text-[15px]">{!w ? 'Nincs adat.' : w.c < 25 ? 'Tiszta ég, ideális a megfigyeléshez.' : w.c < 60 ? 'Részben felhős, keress tiszta részt északon.' : w.c < 85 ? 'Felhős, csak a résekben láthatsz valamit.' : `${cloudWord(w.c)}, a sarki fényt most eltakarja.`}</p></div>
    <div className="glass p-5 flex gap-4 items-center"><MoonDisc {...m} /><div><h3 className="text-mute">Hold</h3><p className="text-xl font-semibold">{m.name}</p><p className="text-[15px]">Megvilágítás: {Math.round(m.fraction * 100)}%</p>
      <p className="mt-2 text-[15px] flex items-center gap-1.5"><MoonStar size={16} />Holdkelte: {m.rise ? dayHm(m.rise, place.tz) : 'nincs 2 napon belül'}</p><p className="text-[15px] flex items-center gap-1.5"><MoonIcon size={16} />Holdnyugta: {m.set ? dayHm(m.set, place.tz) : 'nincs 2 napon belül'}</p></div></div>
  </div>;
}
