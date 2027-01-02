import { useEffect, useMemo, useRef, useState } from 'react';
import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';
import { Crosshair, Minus, Plus } from 'lucide-react';
import { CLOUD, loadClouds, loadOval, oval } from '../services/live.js';
import { PLACES } from '../services/places.js';
import { useMinute } from '../lib/useAurora.js';
import { hm } from '../lib/format.js';
const land = feature(world, world.objects.land || world.objects.countries), borders = mesh(world, world.objects.countries, (a, b) => a !== b), grid = geoGraticule10();
// The place sits below the middle, so the aurora zone north of it is in view.
const home = p => ({ lon: p.lon + 4, lat: Math.max(20, Math.min(78, p.lat + 6)), z: 1 });
const INK = {
  night: { sea: '#081024', land: '#1b2649', grid: '#ffffff0d', cloud: '190,202,232', glow: '0,255,157', inner: '#ffffff2e', coast: '#ffffff66', text: '#EEF3FF', halo: '#050814' },
  day: { sea: '#BFDDF5', land: '#F4F7EE', grid: '#0b1a3a12', cloud: '92,110,145', glow: '0,140,88', inner: '#0b1a3a2e', coast: '#0b1a3a77', text: '#0B1A3A', halo: '#FFFFFF' },
};
export default function AuroraMap({ place, theme }) {
  const box = useRef(), cv = useRef(), [w, setW] = useState(0), [view, setView] = useState(() => home(place)), [on, setOn] = useState({ oval: true, cloud: true }), [data, setData] = useState({});
  useEffect(() => setView(home(place)), [place.lat, place.lon]);
  const h = Math.round(Math.min(560, Math.max(360, w * .62))), R = Math.max(w * .78, h * .95) * view.z;
  useEffect(() => { const ro = new ResizeObserver(([e]) => setW(e.contentRect.width)); ro.observe(box.current); return () => ro.disconnect(); }, []);
  useMinute(() => { loadOval().then(() => setData(d => ({ ...d, oval: oval() }))); loadClouds().then(c => setData(d => ({ ...d, cloud: c }))); }, []);
  const pr = useMemo(() => geoOrthographic().rotate([-view.lon, -view.lat]).scale(R).translate([w / 2, h / 2]).clipAngle(90).precision(.5), [view, w, h]);
  const center = [view.lon, view.lat], seen = (lo, la) => geoDistance([lo, la], center) < 1.5;
  useEffect(() => {
    if (!w) return; const C0 = INK[theme], c = cv.current, k = Math.min(2, devicePixelRatio || 1); c.width = w * k; c.height = h * k;
    const g = c.getContext('2d'); g.scale(k, k); const path = geoPath(pr, g);
    const fill = (o, s) => { g.beginPath(); path(o); g.fillStyle = s; g.fill(); }, line = (o, s, t = 1) => { g.beginPath(); path(o); g.strokeStyle = s; g.lineWidth = t; g.stroke(); };
    fill({ type: 'Sphere' }, C0.sea); fill(land, C0.land); line(grid, C0.grid);
    // Coarse layers are painted small, then scaled up so the cells melt together.
    const q = .2, soft = cells => { const o = document.createElement('canvas'); o.width = Math.ceil(w * q); o.height = Math.ceil(h * q); const x = o.getContext('2d'); x.scale(q, q); cells(x); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(o, 0, 0, w, h); };
    const cell = (x, lo, la, dlo, dla) => { if (!seen(lo + dlo / 2, la + dla / 2)) return; const p = [[lo, la], [lo + dlo, la], [lo + dlo, la + dla], [lo, la + dla]].map(pr); x.beginPath(); p.forEach((a, i) => x[i ? 'lineTo' : 'moveTo'](a[0], a[1])); x.fill(); };
    if (on.cloud && data.cloud) soft(x => { const C = CLOUD, v = (i, j) => data.cloud[i * C.nlo + j]; for (let i = 0; i < C.nla - 1; i++) for (let j = 0; j < C.nlo - 1; j++) for (let a = 0; a < 3; a++) for (let b = 0; b < 5; b++) { const s = (a + .5) / 3, t = (b + .5) / 5, z = (v(i, j) * (1 - t) + v(i, j + 1) * t) * (1 - s) + (v(i + 1, j) * (1 - t) + v(i + 1, j + 1) * t) * s; x.fillStyle = `rgba(${C0.cloud},${(z / 100) ** 1.6 * .42 * Math.min(1, (i + s) / 1.2, (C.nla - 1 - i - s) / 1.2, (j + t) / 1.5, (C.nlo - 1 - j - t) / 1.5)})`; cell(x, C.lo0 + j * C.dlo + b, C.la0 + i * C.dla + a, 1.06, 1.06); } });
    if (on.oval && data.oval) soft(x => { for (let la = 40; la < 90; la++) for (let lo = 0; lo < 360; lo += 2) { const v = data.oval.v[(la + 90) * 360 + lo]; if (v < 3) continue; x.fillStyle = `rgba(${C0.glow},${Math.min(.85, .1 + v / 70)})`; cell(x, lo, la, 2.1, 1.1); } });
    line(borders, C0.inner, .7); line(land, C0.coast, .9);
    g.font = '600 13px "Archivo Variable",sans-serif'; g.textBaseline = 'middle';
    const taken = [], own = pr([place.lon, place.lat]); taken.push([own[0] - 45, own[1] - 10, own[0] + 45, own[1] + 34]);
    for (const p of PLACES) { if (!seen(p.lon, p.lat) || Math.abs(p.lat - place.lat) + Math.abs(p.lon - place.lon) < 2) continue; const [x, y] = pr([p.lon, p.lat]); const b = [x - 4, y - 9, x + 11 + g.measureText(p.name).width, y + 9]; if (taken.some(t => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1])) continue; taken.push(b); g.fillStyle = C0.text; g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = C0.halo; g.strokeText(p.name, x + 7, y); g.fillText(p.name, x + 7, y); }
  }, [w, h, pr, data, on, place, theme]);
  const turn = (dx, dy) => setView(v => ({ ...v, lon: ((v.lon - dx / R * 57.3 / Math.cos(v.lat * Math.PI / 180 * .8) + 540) % 360) - 180, lat: Math.max(20, Math.min(88, v.lat + dy / R * 57.3)) })), zoom = k => setView(v => ({ ...v, z: Math.max(.5, Math.min(5, v.z * k)) }));
  // One finger turns the map, two fingers zoom it. The page itself never scrolls from here.
  const fingers = useRef(new Map()), gap = () => { const [a, b] = [...fingers.current.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
  const down = e => { fingers.current.set(e.pointerId, [e.clientX, e.clientY]); e.currentTarget.setPointerCapture(e.pointerId); };
  const move = e => {
    const f = fingers.current, was = f.get(e.pointerId); if (!was) return;
    const two = f.size === 2, before = two && gap(); f.set(e.pointerId, [e.clientX, e.clientY]);
    if (two) zoom(gap() / before); else if (f.size === 1) turn(e.clientX - was[0], e.clientY - was[1]);
  };
  const up = e => fingers.current.delete(e.pointerId);
  useEffect(() => { const c = cv.current, stop = e => e.cancelable && e.preventDefault(); c.addEventListener('touchmove', stop, { passive: false }); return () => c.removeEventListener('touchmove', stop); }, []); // older iPhones
  const pin = w && seen(place.lon, place.lat) ? pr([place.lon, place.lat]) : null, t = data.oval?.t;
  return <div><div className="flex flex-wrap items-center justify-between gap-3"><h2>Aurora-térkép</h2><div className="flex gap-2"><button className="pill" aria-pressed={on.oval} onClick={() => setOn(o => ({ ...o, oval: !o.oval }))}>Sarki fény</button><button className="pill" aria-pressed={on.cloud} onClick={() => setOn(o => ({ ...o, cloud: !o.cloud }))}>Felhők</button></div></div>
    <div ref={box} className="mt-4 relative glass overflow-hidden">
      <canvas ref={cv} style={{ width: w, height: h }} role="img" tabIndex={0} aria-label={`Térkép a sarki fény zónájával. Jelölve: ${place.name}. A nyilakkal forgatható.`} className="block touch-none select-none cursor-grab active:cursor-grabbing"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onKeyDown={e => { const k = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key]; if (k) { e.preventDefault(); turn(...k); } }} />
      {pin && <span className="pin" style={{ left: pin[0], top: pin[1] }} />}{pin && <span className="absolute -translate-x-1/2 mt-3 rounded-md bg-night/85 px-2 text-[14px] font-semibold pointer-events-none" style={{ left: pin[0], top: pin[1] }}>{place.name}</span>}
      <div className="absolute right-3 top-3 flex flex-col gap-2">{[[Plus, 'Nagyítás', () => zoom(1.4)], [Minus, 'Kicsinyítés', () => zoom(1 / 1.4)], [Crosshair, 'Ugrás a helyemre', () => setView(home(place))]].map(([I, l, f]) => <button key={l} className="pill px-3! bg-night/70!" aria-label={l} onClick={f}><I size={20} /></button>)}</div>
    </div>
    <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-mute"><span className="flex items-center gap-2">Sarki fény esélye: <i className="h-2.5 w-24 rounded-full" style={{ background: `linear-gradient(90deg,rgba(${INK[theme].glow},.13),rgb(${INK[theme].glow}))` }} /> alacsonytól magasig</span><span className="flex items-center gap-2"><i className="size-3 rounded-full bg-track" /> Felhőtakaró, Észak-Európa</span>{t && <span>Érvényes: {hm(t, place.tz)}</span>}{data.oval === null && <span>A sarkifény-zóna most nem elérhető.</span>}{data.cloud === null && <span>A felhőtérkép most nem elérhető.</span>}</div>
  </div>;
}
