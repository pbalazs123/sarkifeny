import { useEffect, useRef, useState } from 'react';
import { cloudWord, deg, fmt, hm, hour, num } from '../lib/format.js';
import WxIcon from './WxIcon.jsx';
const H = 36e5;
export function Hourly({ f, place }) {
  const [n, setN] = useState(6), hs = f.hours.slice(0, n);
  return <div><div className="flex flex-wrap items-center justify-between gap-3"><h2>Következő órák</h2><div className="flex gap-2">{[6, 12].map(x => <button key={x} className="pill" aria-pressed={n === x} onClick={() => setN(x)}>{x} óra</button>)}</div></div>
    {!hs.length ? <p className="mt-4 text-mute">Az előrejelzés most nem elérhető.</p> :
      <div className="@container mt-4 glass px-2 py-4 sm:px-4"><ol className={`grid gap-y-6 grid-cols-6 ${n === 12 ? '@2xl:grid-cols-12' : ''}`}>{hs.map((h, i) => { const p = Math.min(95, Math.round(h.s * 100)); return <li key={h.t} className="text-center text-[clamp(13px,4.2cqi,17px)]">
        <p className={`tnum ${i ? 'text-mute' : 'font-semibold'}`}>{i ? hm(Math.floor(h.t / H) * H, place.tz) : 'Most'}</p>
        <div className="mt-2 h-20 flex flex-col justify-end items-center"><span className="tnum font-semibold">{p}%</span><i className="mt-1 w-2/5 max-w-10 rounded-t-[4px]" style={{ height: Math.max(3, p * .52), background: h.d ? 'var(--color-emerald)' : 'var(--color-track)', opacity: h.d ? .45 + .55 * h.s : 1 }} /></div>
        <div className="border-t border-line/15 pt-2"><WxIcon h={h} place={place} className="size-[clamp(28px,9cqi,44px)] mx-auto" /><p className="tnum mt-1">{num(Math.round(h.temp) || 0)}°</p></div></li>; })}</ol></div>}
  </div>;
}
const M = {
  s: ['Esély', '%', h => Math.min(95, h.s * 100), [0, 100]], kp: ['KP-index', '', h => h.kp, [0, 9]],
  temp: ['Hőmérséklet', '°C', h => h.temp, null], c: ['Felhőtakaró', '%', h => h.c, [0, 100]],
};
export function Outlook({ f, place }) {
  const [m, setM] = useState('s'), [w, setW] = useState(0), [at, setAt] = useState(null), box = useRef();
  useEffect(() => { const ro = new ResizeObserver(([e]) => setW(e.contentRect.width)); ro.observe(box.current); return () => ro.disconnect(); }, [!f.hours.length]);
  const hs = f.hours, [name, unit, get, dom] = M[m], ht = 240, pl = 44, pr = 12, pt = 16, pb = 46;
  if (!hs.length) return <div ref={box}><h2>3 napos kilátások</h2><p className="mt-4 text-mute">Az előrejelzés most nem elérhető.</p></div>;
  const vs = hs.map(get), lo = dom ? dom[0] : Math.floor((Math.min(...vs) - 1) / 5) * 5, hi = dom ? dom[1] : Math.ceil((Math.max(...vs) + 1) / 5) * 5;
  const t0 = hs[0].t, t1 = hs.at(-1).t, X = t => pl + (t - t0) / (t1 - t0 || 1) * (w - pl - pr), Y = v => pt + (hi - v) / (hi - lo) * (ht - pt - pb);
  const line = hs.map((h, i) => m === 'kp' && i ? `H${X(h.t).toFixed(1)}V${Y(vs[i]).toFixed(1)}` : `${i ? 'L' : 'M'}${X(h.t).toFixed(1)} ${Y(vs[i]).toFixed(1)}`).join('');
  const ticks = m === 'kp' ? [0, 3, 6, 9] : dom ? [0, 50, 100] : Array.from({ length: (hi - lo) / 5 + 1 }, (_, i) => lo + 5 * i).filter((_, i, a) => a.length < 5 || i % 2 === 0);
  const nights = []; for (const h of hs) { const l = nights.at(-1); if (h.d) l && l[1] === h.t - H ? l[1] = h.t : nights.push([h.t, h.t]); }
  const wide = w > 560, lab = v => m === 'kp' ? num(v, 1) : m === 'temp' ? deg(v) : Math.round(v) + '%';
  const near = e => { const r = e.currentTarget.getBoundingClientRect(), t = t0 + (e.clientX - r.left - pl) / (w - pl - pr) * (t1 - t0); setAt(Math.max(0, Math.min(hs.length - 1, Math.round((t - t0) / H)))); };
  const key = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); setAt(a => Math.max(0, Math.min(hs.length - 1, (a ?? 0) + d))); } };
  const h = at != null ? hs[at] : null;
  return <div><div className="flex flex-wrap items-center justify-between gap-3"><h2>3 napos kilátások</h2><div className="grid grid-cols-2 gap-2 w-full sm:w-auto sm:flex" role="group" aria-label="Mit mutasson a grafikon">{Object.entries(M).map(([k, v]) => <button key={k} className="pill justify-center" aria-pressed={m === k} onClick={() => setM(k)}>{v[0]}</button>)}</div></div>
    <div className="mt-4 glass p-3 sm:p-5">
      <div ref={box} className="relative">{w > 0 && <svg width={w} height={ht} tabIndex={0} role="img" aria-label={`${name} a következő 3 napban. A nyilakkal óránként léptethető.`} className="block touch-pan-y select-none" onPointerMove={near} onPointerDown={near} onPointerLeave={() => setAt(null)} onKeyDown={key} onBlur={() => setAt(null)}>
        <defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--color-emerald)" stopOpacity=".32" /><stop offset="1" stopColor="var(--color-emerald)" stopOpacity="0" /></linearGradient></defs>
        {nights.map(([a, b]) => <rect key={a} x={X(a)} y={pt} width={Math.max(1, X(b) - X(a))} height={ht - pt - pb} fill="var(--color-track)" opacity=".35" />)}
        {ticks.map(v => <g key={v}><line x1={pl} x2={w - pr} y1={Y(v)} y2={Y(v)} stroke="var(--color-line)" opacity=".12" /><text x={pl - 8} y={Y(v) + 4} textAnchor="end" fontSize="13" fill="var(--color-mute)">{num(v)}{unit === '%' ? '%' : unit ? '°' : ''}</text></g>)}
        {hs.map(x => { const hh = hour(x.t, place.tz), px = X(x.t); return hh % (wide ? 6 : 12) === 0 && px < w - 14 && <g key={x.t}><text x={px} y={ht - pb + 18} textAnchor="middle" fontSize="13" fill="var(--color-mute)">{hh}</text>{hh === 12 && <text x={px} y={ht - 8} textAnchor="middle" fontSize="13" fill="var(--color-ink)">{fmt(x.t, place.tz, { weekday: 'long' })}</text>}</g>; })}
        <path d={`${line}V${ht - pb}H${pl}Z`} fill="url(#fill)" /><path d={line} fill="none" stroke="var(--color-emerald)" strokeWidth="2" strokeLinejoin="round" />
        {h && <g><line x1={X(h.t)} x2={X(h.t)} y1={pt} y2={ht - pb} stroke="var(--color-ink)" opacity=".5" /><circle cx={X(h.t)} cy={Y(vs[at])} r="5" fill="var(--color-emerald)" stroke="var(--color-deep)" strokeWidth="2" /></g>}
      </svg>}
      {h && <div className="absolute top-1 pointer-events-none rounded-xl bg-night border border-line/20 px-3 py-2 text-[14px] whitespace-nowrap" style={X(h.t) > w / 2 ? { right: w - X(h.t) + 12 } : { left: X(h.t) + 12 }}><p className="font-semibold">{fmt(h.t, place.tz, { weekday: 'long' })} {hm(Math.floor(h.t / H) * H, place.tz)}</p><p>Esély: {Math.min(95, Math.round(h.s * 100))}%</p><p>KP-index: {num(h.kp, 1)}</p><p>{deg(h.temp)}, {cloudWord(h.c).toLowerCase()}</p></div>}</div>
      <p className="mt-1 text-[14px] text-mute">{name}{unit && `, ${unit}`}. Vízszintesen: óra. A sötétebb sáv az éjszaka.</p>
    </div>
  </div>;
}
export function Nights({ f, place }) {
  const days = Object.entries(Object.groupBy(f.hours.filter(x => x.d), x => fmt(x.t - 12 * H, place.tz, { weekday: 'long' }))).slice(0, 3);
  return <div><h2>Mikor érdemes nézni?</h2>
    {days.length ? <ul className="mt-4 grid gap-3 sm:grid-cols-3">{days.map(([d, x]) => { const b = x.reduce((a, y) => y.s > a.s ? y : a); return <li key={d} className="glass px-4 sm:px-5 py-4 grid grid-cols-[1fr_4.25rem_5.1rem] sm:block items-baseline gap-2"><p>{d === fmt(f.now - 12 * H, place.tz, { weekday: 'long' }) ? 'Ma' : d.replace(/^./, c => c.toUpperCase())} éjszaka</p><p className="wide text-2xl font-bold tnum text-right sm:text-left sm:mt-1">{Math.min(95, Math.round(b.s * 100))}%</p><p className="text-mute text-[15px] tnum text-right sm:text-left whitespace-nowrap">{b.s >= .12 ? `${hm(Math.floor(b.t / H) * H, place.tz)} körül` : 'nem várható'}</p></li>; })}</ul> : <p className="mt-4 text-mute">Az előrejelzés most nem elérhető, vagy nem lesz elég sötét.</p>}</div>;
}
