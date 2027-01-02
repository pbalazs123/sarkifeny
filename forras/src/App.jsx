import { useEffect, useRef, useState } from 'react';
import { Bell, Camera, ChevronDown, Map, Sparkles } from 'lucide-react';
import Header, { Position } from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import SolarWind, { Kp } from './components/Space.jsx';
import { Hourly, Nights, Outlook } from './components/Forecast.jsx';
import Weather from './components/Weather.jsx';
import Cameras from './components/Cameras.jsx';
import AuroraMap from './components/AuroraMap.jsx';
import { Alerts } from './components/Alerts.jsx';
import Tips from './components/Tips.jsx';
import { useAurora } from './lib/useAurora.js';
import { useTheme } from './lib/useTheme.js';
import { useUpdate } from './lib/useUpdate.js';
import { BERGEN } from './services/places.js';
import { locate, nameOf } from './services/geo.js';
import { DEMO } from './services/live.js';
import { km, ls } from './lib/format.js';
const HELY = 'aurorafigyelo-hely';
// Only her own position is remembered. A town picked in the search lasts until she leaves the app.
const own = () => { const p = ls.get(HELY); return p?.here ? p : null; };
const NAV = [['most', 'Most', Sparkles], ['terkep', 'Térkép', Map], ['kamerak', 'Kamerák', Camera], ['ertesites', 'Értesítés', Bell]];
export default function App() {
  const [place, set] = useState(() => own() || BERGEN), [error, setError] = useState(''), [locating, setLocating] = useState(false), [more, setMore] = useState(false);
  const { f, offline } = useAurora(place), theme = useTheme(place); useUpdate();
  const shown = useRef(place), picked = useRef(0);
  const setPlace = p => { shown.current = p; set(p); if (p.here) ls.set(HELY, p); };
  const pick = p => { picked.current = Date.now(); setError(''); setPlace(p); };
  // ask: the button. back: the app was opened, so return to her position. follow: she may have moved.
  const find = async how => {
    const ask = how === 'ask', from = Date.now(), last = own();
    if (ask) { setLocating(true); setError(''); }
    if (how === 'back' && last && shown.current !== last && !shown.current.here) setPlace(last);
    try {
      const p = await locate(), known = last?.cc && km(last, p) < 3 ? last : null;
      if (ask) setPlace(known || p);
      const n = known || await nameOf(p);
      if (picked.current > from || how === 'follow' && !shown.current.here) return; // a town picked meanwhile wins
      if (shown.current.lat !== n.lat || shown.current.lon !== n.lon || shown.current.name !== n.name || !shown.current.here) setPlace(n); else if (!shown.current.cc && n.cc) setPlace(n);
    } catch (e) { if (ask) setError(e.message); } finally { if (ask) setLocating(false); }
  };
  const looked = useRef(0), left = useRef(0);
  useEffect(() => {
    const look = how => { looked.current = Date.now(); find(how); };
    const change = () => {
      if (document.hidden) { left.current = Date.now(); return; }
      const away = Date.now() - left.current; // a short look at another app keeps the picked town
      if (away > 3e5) look('back'); else if (shown.current.here && Date.now() - looked.current > 6e4) look('follow');
    };
    look('back');
    const t = setInterval(() => { if (!document.hidden && shown.current.here && Date.now() - looked.current > 6e5) look('follow'); }, 6e4);
    document.addEventListener('visibilitychange', change);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', change); };
  }, []);
  return <>
    <Header place={place} setPlace={pick} onLocate={() => find('ask')} locating={locating} error={error} />
    {DEMO && <p className="bg-warn text-night text-center font-semibold px-4 py-2">Mintaadatokat látsz, nem valódi mérést. <a className="underline" href="./">Élő adatok</a></p>}
    <main className="pb-[calc(96px+env(safe-area-inset-bottom))] md:pb-16">
      <Hero f={f} place={place} offline={offline} theme={theme} />
      <div className="relative mx-auto max-w-6xl px-4 -mt-20 sm:-mt-24 grid gap-12 *:min-w-0">
        <section id="terkep"><AuroraMap place={place} theme={theme} /></section>
        <Kp f={f} place={place} />
        <section id="kamerak"><Cameras place={place} /></section>
        <Nights f={f} place={place} />
        <section id="ertesites"><h2 className="mb-4">Értesítés</h2><Alerts /></section>
        <details className="group" onToggle={e => setMore(e.currentTarget.open)}><summary className="glass px-5 min-h-14 flex items-center justify-between list-none [&::-webkit-details-marker]:hidden text-lg font-semibold">Részletek<ChevronDown className="transition-transform group-open:rotate-180" /></summary>
          {more && <div className="mt-8 grid gap-12 *:min-w-0"><Hourly f={f} place={place} /><Outlook f={f} place={place} /><div><h2 className="mb-4">Időjárás és égbolt</h2><Weather f={f} place={place} /></div><div><h2 className="mb-4">Napszél</h2><SolarWind f={f} /></div><div><h2 className="mb-4">Terepi tippek</h2><div className="grid gap-4 md:grid-cols-2 items-start"><Tips f={f} /></div></div><Position place={place} /></div>}
        </details>
        <footer className="text-[14px] text-mute border-t border-line/12 pt-5">Adatok: NOAA SWPC, MET Norway, Open-Meteo. Képek: yr.no, Norsk Luftambulanse, Windy, Országos Meteorológiai Szolgálat.</footer>
      </div>
    </main>
    <nav aria-label="Fő részek" className="fixed z-20 inset-x-0 bottom-0 md:hidden bg-night/85 backdrop-blur-lg border-t border-line/10 pb-[env(safe-area-inset-bottom)]"><ul className="flex">{NAV.map(([id, l, I]) => <li key={id} className="flex-1"><a href={'#' + id} onClick={e => { e.preventDefault(); id === 'most' ? scrollTo({ top: 0 }) : document.getElementById(id).scrollIntoView(); }} className="flex flex-col items-center justify-center gap-0.5 min-h-15 text-[13px]"><I size={22} />{l}</a></li>)}</ul></nav>
  </>;
}
