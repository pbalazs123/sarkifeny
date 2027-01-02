import { useEffect, useRef, useState } from 'react';
import { LocateFixed, LoaderCircle, MapPin, Search } from 'lucide-react';
import { PLACES } from '../services/places.js';
import { search, searchLocal } from '../services/geo.js';
import WxIcon from './WxIcon.jsx';
import { coord, deg, flag, num } from '../lib/format.js';
import { S } from '../services/live.js';

export default function Header({ place, setPlace, onLocate, locating, error }) {
  const [q, setQ] = useState(''), [open, setOpen] = useState(false), [hits, setHits] = useState(PLACES), [note, setNote] = useState('');
  const box = useRef();
  useEffect(() => {
    const t = q.trim(); setNote('');
    if (t.length < 2) { setHits(PLACES); return; }
    const mine = searchLocal(t); setHits(mine);
    const ac = new AbortController(), timer = setTimeout(async () => {
      try { const r = await search(t, ac.signal), all = [...mine, ...r.filter(x => !mine.some(m => Math.abs(m.lat - x.lat) + Math.abs(m.lon - x.lon) < .3))]; setHits(all); if (!all.length) setNote('Nincs ilyen nevű település.'); }
      catch (e) { if (e.name !== 'AbortError' && !mine.length) setNote('A kereső most nem elérhető. Próbáld újra később.'); }
    }, 300);
    return () => { clearTimeout(timer); ac.abort(); };
  }, [q]);
  useEffect(() => { const f = e => !box.current?.contains(e.target) && setOpen(false); addEventListener('pointerdown', f); return () => removeEventListener('pointerdown', f); }, []);
  const pick = p => { setPlace(p); setOpen(false); setQ(''); };
  return <header className="topbar sticky top-0 z-30 bg-night/80 backdrop-blur-lg border-b border-line/10 pt-[env(safe-area-inset-top)]">
    <div className="mx-auto max-w-6xl px-4 py-2.5 flex items-center gap-2 sm:gap-3">
      <p className="wide font-bold text-lg mr-auto sm:mr-4">AuroraFigyelő</p>
      <div ref={box} className="static sm:relative sm:flex-1 sm:max-w-sm sm:mr-auto">
        <button className="pill px-3! sm:hidden" aria-label="Város keresése" aria-expanded={open} onClick={() => setOpen(!open)}><Search size={20} /></button>
        <div className={`${open ? 'block' : 'hidden'} sm:block absolute sm:static inset-x-4 top-[calc(100%+8px)] max-sm:glass max-sm:bg-deep! max-sm:p-2`} onKeyDown={e => { if (e.key === 'Escape') setOpen(false); if (e.key === 'Enter' && hits[0]) pick(hits[0]); }}>
          <label className="flex items-center gap-2 min-h-11 px-3 rounded-full bg-line/8 border border-line/12 focus-within:border-cyan">
            <Search size={18} className="text-mute shrink-0" /><input id="varos" type="search" autoComplete="off" value={q} onChange={e => setQ(e.target.value)} onFocus={() => setOpen(true)} placeholder="Város keresése" aria-label="Város keresése" className="w-full bg-transparent outline-none text-base placeholder:text-mute" />
          </label>
          {open && <ul className="mt-1 max-h-[55vh] overflow-auto hide-bar sm:absolute sm:inset-x-0 sm:glass sm:bg-deep! sm:p-2 z-10">
            {hits.map(p => <li key={p.lat + ',' + p.lon}><button onClick={() => pick(p)} className="w-full text-left rounded-xl px-3 min-h-11 hover:bg-line/10 flex justify-between items-center gap-3"><span>{p.name}</span><span className="text-sm text-mute truncate">{p.country}</span></button></li>)}
            {note && <li className="px-3 py-2 text-mute" role="status">{note}</li>}
          </ul>}
        </div>
      </div>
      <button className="pill" onClick={onLocate} disabled={locating} aria-label="Helyzetem meghatározása">{locating ? <LoaderCircle size={20} className="animate-spin" /> : <LocateFixed size={20} />}<span className="hidden lg:inline">Helyzetem meghatározása</span><span className="lg:hidden max-[359px]:hidden">Helyzetem</span></button>
    </div>
    {error && <p role="alert" className="mx-auto max-w-6xl px-4 pb-3 text-warn">{error}</p>}
  </header>;
}
export function PlaceLine({ place, f }) {
  return <div className="flex items-center justify-between gap-3"><p className="inline-flex items-center gap-1.5 text-lg font-semibold"><MapPin size={18} className="text-emerald shrink-0" /><span>{place.name}{flag(place.cc) && <>, <span role="img" aria-label={place.country || place.cc}>{flag(place.cc)}</span></>}</span></p>{f.wx && <p className="inline-flex items-center gap-2 text-2xl font-semibold tnum"><WxIcon h={{ ...f.wx, t: f.now }} place={place} className="size-9" />{deg(f.wx.temp)}</p>}</div>;
}
export const Position = ({ place }) => <p className="text-mute text-[15px] tnum">{place.name}: {coord(place)} Mágneses szélesség: {num(Math.abs(S.mlat(place)), 1)}°</p>;
