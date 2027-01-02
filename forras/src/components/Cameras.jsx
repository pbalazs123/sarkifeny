import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, X } from 'lucide-react';
import { CAMERAS } from '../services/cameras.js';
import { DEMO } from '../services/live.js';
import { useMinute } from '../lib/useAurora.js';
import { hm, km } from '../lib/format.js';
const stamp = () => Math.floor(Date.now() / 6e4);
function Shot({ view, size, alt, cls, onState }) { // swaps only when the new picture has loaded
  const [src, set] = useState(null), [bad, setBad] = useState(false);
  useMinute(() => {
    if (DEMO) { setBad(true); return onState?.(null); }
    const u = view.url(size) + 't=' + stamp(), i = new Image(); i.referrerPolicy = 'no-referrer';
    i.onload = () => { set({ u, v: view }); setBad(false); onState?.(Date.now()); }; i.onerror = () => { setBad(true); onState?.(null); }; i.src = u;
  }, [view]);
  const ok = src?.v === view;
  return <div className={`relative bg-night ${cls}`}>{ok ? <img src={src.u} alt={alt} referrerPolicy="no-referrer" className="size-full object-cover" /> : <div className="size-full grid place-items-center text-mute bg-linear-to-b from-deep to-track/40">{bad ? <span className="flex flex-col items-center gap-2"><ImageOff />{DEMO ? 'Mintakép helye' : 'A kamera most nem elérhető'}</span> : 'A kép töltődik…'}</div>}</div>;
}
function Card({ cam, view, open }) {
  const [at, setAt] = useState(null);
  return <li className="glass overflow-hidden"><button onClick={open} className="w-full text-left block" aria-label={`${cam.place}, ${view.label} nagyban`}>
    <div className="relative"><Shot view={view} size={1200} alt={`Kamerakép: ${cam.place}, ${view.label}`} cls="aspect-3/2" onState={setAt} />{at && <span className="absolute left-3 top-3 rounded-md bg-night/85 px-2 py-0.5 text-[13px] font-bold inline-flex items-center gap-1.5"><i className="size-2 rounded-full bg-[#ff4d5e]" />ÉLŐ</span>}
      <span className="absolute left-3 bottom-3 rounded-md bg-night/85 px-2.5 py-1 font-semibold">{view.label === cam.place ? cam.place : `${cam.place}: ${view.label}`}</span></div></button></li>;
}
function Lightbox({ cam, start, close }) {
  const d = useRef(), [i, setI] = useState(start), [at, setAt] = useState(null), n = cam.views.length, v = cam.views[i];
  useEffect(() => { d.current.showModal(); document.documentElement.style.overflow = 'hidden'; return () => { document.documentElement.style.overflow = ''; }; }, []);
  const go = x => setI((i + x + n) % n);
  return <dialog ref={d} onClose={close} onClick={e => e.target === d.current && d.current.close()} onKeyDown={e => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); }} aria-label={`${cam.place} kamerái`} className="m-auto w-full max-w-5xl bg-deep text-ink rounded-2xl overflow-hidden backdrop:bg-night/90 p-0">
    <div className="flex items-center justify-between gap-3 pl-5 pr-2 py-2"><p className="text-lg font-semibold">{cam.place}{n > 1 && `: ${v.label}`}</p><button className="pill px-3!" onClick={() => d.current.close()} aria-label="Bezárás"><X size={20} /></button></div>
    <Shot view={v} size={2000} alt={`${cam.place}, ${v.label}`} cls="aspect-3/2 max-h-[70dvh] w-full" onState={setAt} />
    <div className="flex items-center justify-between gap-3 p-3"><p className="text-mute text-[15px] pl-2">{at ? `Betöltve: ${hm(at)}. ` : ''}Állókép, percenként frissítjük.</p>{n > 1 && <div className="flex gap-2"><button className="pill px-3!" onClick={() => go(-1)} aria-label="Előző nézet"><ChevronLeft size={20} /></button><button className="pill px-3!" onClick={() => go(1)} aria-label="Következő nézet"><ChevronRight size={20} /></button></div>}</div>
  </dialog>;
}
// Cameras follow the chosen place: its own, or the nearest place that has one.
export default function Cameras({ place }) {
  const [open, setOpen] = useState(null);
  const [dist, cam] = CAMERAS.map(c => [km(c, place), c]).sort((a, b) => a[0] - b[0])[0];
  return <div><h2>Élő kamerák</h2>
    {dist > 300 ? <p className="mt-4 glass p-5">Ennek a helynek a közelében nincs kameránk.</p> : <>
      {dist > 40 && <p className="mt-1 text-mute">A legközelebbi kamera {Math.round(dist / 10) * 10} km-re van.</p>}
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{cam.views.map((v, i) => <Card key={cam.id + v.label} cam={cam} view={v} open={() => setOpen(i)} />)}</ul></>}
    {open != null && <Lightbox cam={cam} start={open} close={() => setOpen(null)} />}
  </div>;
}
