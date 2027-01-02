import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, X } from 'lucide-react';
import { CAMERAS } from '../services/cameras.js';
import { DEMO, forecast, load } from '../services/live.js';
import { useMinute } from '../lib/useAurora.js';
import { deg, hm, km } from '../lib/format.js';
const stamp = () => Math.floor(Date.now() / 6e4);
function Shot({ view, size, alt, cls, onState }) { // swaps only when the new picture has loaded
  const [src, set] = useState(null), [bad, setBad] = useState(false);
  useMinute(() => {
    if (DEMO) { setBad(true); return onState?.(null); }
    const u = view.url(size) + 't=' + stamp(), i = new Image(); i.referrerPolicy = 'no-referrer';
    i.onload = () => { set({ u, v: view }); setBad(false); onState?.(Date.now()); }; i.onerror = () => { setBad(true); onState?.(null); }; i.src = u;
  }, [view]);
  const ok = src?.v === view;
  return <div className={`relative bg-night ${cls}`}>{ok ? <img src={src.u} alt={alt} referrerPolicy="no-referrer" className="size-full object-cover" /> : <div className="size-full grid place-items-center text-mute bg-linear-to-b from-deep to-[#123]">{bad ? <span className="flex flex-col items-center gap-2"><ImageOff />{DEMO ? 'Mintakép helye' : 'A kamera most nem elérhető'}</span> : 'A kép töltődik…'}</div>}</div>;
}
function Card({ cam, near, f, open }) {
  const [at, setAt] = useState(null), w = f.wx;
  return <li className="glass overflow-hidden"><button onClick={open} className="w-full text-left block" aria-label={`${cam.place} kameraképe nagyban`}>
    <div className="relative"><Shot view={cam.views[0]} size={1200} alt={`Kamerakép: ${cam.place}`} cls="aspect-3/2" onState={setAt} />{at && <span className="absolute left-3 top-3 rounded-md bg-night/85 px-2 py-0.5 text-[13px] font-bold inline-flex items-center gap-1.5"><i className="size-2 rounded-full bg-[#ff4d5e]" />ÉLŐ</span>}{near && <span className="absolute right-3 top-3 rounded-md bg-emerald text-night px-2 py-0.5 text-[13px] font-semibold">A közeledben</span>}</div>
    <div className="p-4 flex justify-between gap-3"><div><p className="text-lg font-semibold">{cam.place}</p><p className="text-mute text-[15px]">Helyi idő: {hm(Date.now(), cam.tz)}</p></div><div className="text-right"><p className="text-lg font-semibold tnum">{w ? deg(w.temp) : '–'}</p><p className="text-mute text-[15px] tnum">Esély: {f.score == null ? '–' : Math.min(95, Math.round(f.score * 100)) + '%'}</p></div></div></button></li>;
}
function Lightbox({ cam, close }) {
  const d = useRef(), [i, setI] = useState(0), [at, setAt] = useState(null), n = cam.views.length, v = cam.views[i];
  useEffect(() => { d.current.showModal(); document.documentElement.style.overflow = 'hidden'; return () => { document.documentElement.style.overflow = ''; }; }, []);
  const go = x => setI((i + x + n) % n);
  return <dialog ref={d} onClose={close} onClick={e => e.target === d.current && d.current.close()} onKeyDown={e => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); }} aria-label={`${cam.place} kamerái`} className="m-auto w-full max-w-5xl bg-deep text-ink rounded-2xl overflow-hidden backdrop:bg-night/90 p-0">
    <div className="flex items-center justify-between gap-3 pl-5 pr-2 py-2"><p className="text-lg font-semibold">{cam.place}{n > 1 && `, ${v.label.toLowerCase()}`}</p><button className="pill px-3!" onClick={() => d.current.close()} aria-label="Bezárás"><X size={20} /></button></div>
    <Shot view={v} size={2000} alt={`${cam.place}, ${v.label}`} cls="aspect-3/2 max-h-[70dvh] w-full" onState={setAt} />
    <div className="flex items-center justify-between gap-3 p-3"><p className="text-mute text-[15px] pl-2">{at ? `Betöltve: ${hm(at)}. ` : ''}Állókép, percenként frissítjük.</p>{n > 1 && <div className="flex gap-2"><button className="pill px-3!" onClick={() => go(-1)} aria-label="Előző nézet"><ChevronLeft size={20} /></button><button className="pill px-3!" onClick={() => go(1)} aria-label="Következő nézet"><ChevronRight size={20} /></button></div>}</div>
  </dialog>;
}
export default function Cameras({ place }) {
  const near = CAMERAS.filter(c => km(c, place) <= 40).sort((a, b) => km(a, place) - km(b, place))[0];
  const list = [...(near ? [near] : []), ...CAMERAS.filter(c => c.featured && c !== near)];
  const [reg, setReg] = useState('Mind'), [active, setActive] = useState(false), [open, setOpen] = useState(null), [, bump] = useState(0);
  useMinute(() => { Promise.all(list.map(c => load('weather', c))).then(() => bump(x => x + 1)); }, [near?.id]);
  const regions = ['Mind', ...new Set(list.map(c => c.region))], r = regions.includes(reg) ? reg : 'Mind';
  const rows = list.map(c => ({ c, f: forecast(c, 1) })).filter(({ c, f }) => (r === 'Mind' || c.region === r) && (!active || f.act >= 2 && f.dark));
  return <div><h2>Élő webkamerák</h2>
    <div className="mt-4 flex gap-2 overflow-x-auto hide-bar -mx-4 px-4" role="group" aria-label="Kamerák szűrése">{regions.map(x => <button key={x} className="pill" aria-pressed={r === x} onClick={() => setReg(x)}>{x}</button>)}<button className="pill" aria-pressed={active} onClick={() => setActive(!active)}>Most erős a sarki fény</button></div>
    {rows.length ? <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{rows.map(({ c, f }) => <Card key={c.id} cam={c} near={c === near} f={f} open={() => setOpen(c)} />)}</ul> : <p className="mt-4 glass p-5">Ezekkel a szűrőkkel most nincs találat. Válassz másik régiót, vagy kapcsold ki az aktivitás szűrőt.</p>}
    {open && <Lightbox cam={open} close={() => setOpen(null)} />}
  </div>;
}
