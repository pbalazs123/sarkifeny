import { useEffect, useState } from 'react';
import { Bell, Camera, CloudMoon, Map, Sparkles } from 'lucide-react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Space from './components/Space.jsx';
import { Hourly, Outlook } from './components/Forecast.jsx';
import Weather from './components/Weather.jsx';
import Cameras from './components/Cameras.jsx';
import AuroraMap from './components/AuroraMap.jsx';
import { Alerts } from './components/Alerts.jsx';
import Tips from './components/Tips.jsx';
import { useAurora } from './lib/useAurora.js';
import { useUpdate } from './lib/useUpdate.js';
import { BERGEN } from './services/places.js';
import { locate, nameOf } from './services/geo.js';
import { DEMO } from './services/live.js';
import { km, ls } from './lib/format.js';
const HELY = 'aurorafigyelo-hely';
function first() {
  const p = ls.get(HELY); if (p) return p;
  const old = ls.get('sarkifeny-hely'); // position saved by the previous version
  return old && ls.get('sarkifeny-mod') === 'itt' ? { ...old, country: '', tz: Intl.DateTimeFormat().resolvedOptions().timeZone, here: true } : BERGEN;
}
const NAV = [['most', 'Most', Sparkles], ['idojaras', 'Időjárás', CloudMoon], ['kamerak', 'Kamerák', Camera], ['terkep', 'Térkép', Map], ['ertesites', 'Értesítés', Bell]];
export default function App() {
  const [place, set] = useState(first), [error, setError] = useState(''), [locating, setLocating] = useState(false);
  const { f, offline } = useAurora(place); useUpdate();
  const setPlace = p => { setError(''); set(p); ls.set(HELY, p); };
  const find = async ask => {
    if (ask) setLocating(true); setError('');
    try { const p = await locate(), old = ls.get(HELY); if (!ask && !old?.here && old) return; if (old?.here && km(old, p) < 3 && old.name !== 'Saját helyem') { if (ask) setPlace(old); return; } setPlace(p); const n = await nameOf(p); set(c => { if (c !== p) return c; ls.set(HELY, n); return n; }); }
    catch (e) { if (ask) setError(e.message); } finally { setLocating(false); }
  };
  useEffect(() => { if (place.here) find(false); }, []); // follow the phone only after she has used the button once
  return <>
    <Header place={place} setPlace={setPlace} onLocate={() => find(true)} locating={locating} error={error} />
    {DEMO && <p className="bg-warn text-night text-center font-semibold px-4 py-2">Mintaadatokat látsz, nem valódi mérést. <a className="underline" href="./">Élő adatok</a></p>}
    <main className="pb-[calc(96px+env(safe-area-inset-bottom))] md:pb-16">
      <Hero f={f} place={place} offline={offline} />
      <div className="relative mx-auto max-w-6xl px-4 -mt-20 sm:-mt-24 grid gap-14 *:min-w-0">
        <Space f={f} place={place} />
        <Hourly f={f} place={place} />
        <Outlook f={f} place={place} />
        <section id="idojaras"><h2 className="mb-4">Időjárás és égbolt</h2><Weather f={f} place={place} /></section>
        <section id="kamerak"><Cameras place={place} /></section>
        <section id="terkep"><AuroraMap place={place} /></section>
        <section id="ertesites"><h2 className="mb-4">Értesítés és terepi tippek</h2><div className="grid gap-4 md:grid-cols-3 items-start"><Alerts /><Tips f={f} /></div></section>
        <footer className="text-[14px] text-mute border-t border-white/12 pt-5">A helyed csak a telefonodon tárolódik. Kerekítve elküldjük az időjárás-szolgálatnak (MET Norway) és a városnév-keresőnek (BigDataCloud). Adatok: NOAA SWPC, MET Norway, Open-Meteo. Képek: yr.no, Norsk Luftambulanse, Windy, Országos Meteorológiai Szolgálat.</footer>
      </div>
    </main>
    <nav aria-label="Fő részek" className="fixed z-20 inset-x-0 bottom-0 md:hidden bg-night/85 backdrop-blur-lg border-t border-white/10 pb-[env(safe-area-inset-bottom)]"><ul className="flex">{NAV.map(([id, l, I]) => <li key={id} className="flex-1"><a href={'#' + id} onClick={e => { e.preventDefault(); id === 'most' ? scrollTo({ top: 0 }) : document.getElementById(id).scrollIntoView(); }} className="flex flex-col items-center justify-center gap-0.5 min-h-15 text-[13px]"><I size={22} />{l}</a></li>)}</ul></nav>
  </>;
}
