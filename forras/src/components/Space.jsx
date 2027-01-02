import { Gauge, Magnet, Wind } from 'lucide-react';
import { dayHm, num } from '../lib/format.js';
// KP colour band: cyan (calm) to emerald (active) to violet (storm).
const dim = c => `color-mix(in srgb, ${c}, #001b33 var(--dim))`; // deeper on the light page
export const kpColor = k => dim(['#1E6E8C', '#0091B5', '#00B4D8', '#00CDBE', '#00E6AE', '#00FF9D', '#6FA9BE', '#8878CC', '#9D4EDD'][Math.min(8, Math.max(0, Math.ceil(k) - 1))]);
const Card = ({ icon: I, title, children }) => <div className="glass p-5"><h3 className="flex items-center gap-2 text-mute"><I size={18} />{title}</h3>{children}</div>;
const Big = ({ v, unit }) => <p className="mt-1 wide text-4xl font-bold tnum">{v}{unit && <span className="ml-1.5 text-lg font-medium text-mute">{unit}</span>}</p>;
function Scale({ min, max, v, marks, bg }) {
  const x = Math.max(0, Math.min(100, (v - min) / (max - min) * 100));
  return <div className="mt-4"><div className="relative h-2 rounded-full" style={{ background: bg }}>{v != null && <span className="absolute top-1/2 size-4 -translate-1/2 rounded-full bg-ink border-3 border-night" style={{ left: x + '%' }} />}</div><div className="mt-1.5 flex justify-between text-[13px] text-mute tnum">{marks.map(m => <span key={m}>{m}</span>)}</div></div>;
}
export function Kp({ f, place }) {
  const kp = f.kp, kw = kp == null ? 'Nincs friss adat' : kp < 2 ? 'Nyugodt' : kp < 4 ? 'Mérsékelt' : kp < 5 ? 'Élénk' : 'Mágneses vihar';
  return <Card icon={Gauge} title="KP-index"><Big v={kp == null ? '–' : num(kp, 1)} unit={kw} />
      <div className="mt-4 flex gap-[2px]" role="img" aria-label={`KP-index a 0–9 skálán: ${kp == null ? 'nincs adat' : num(kp, 1)}`}>{Array.from({ length: 9 }, (_, i) => <i key={i} className="h-2 flex-1 rounded-[3px]" style={{ background: kpColor(i + 1), opacity: kp != null && kp > i ? 1 : .2 }} />)}</div>
      <div className="mt-1.5 flex justify-between text-[13px] text-mute tnum"><span>0</span><span>3</span><span>6</span><span>9</span></div>
      <p className="mt-3 text-[15px]">{f.kpPeak ? <>Várható csúcs 24 órán belül: <b className="tnum">{num(f.kpPeak.v, 1)}</b>, {dayHm(f.kpPeak.t, place.tz)}</> : 'Az előrejelzés most nem elérhető.'}</p></Card>;
}
export default function SolarWind({ f }) {
  const bz = f.bz, sp = f.speed;
  return <div className="grid gap-4 md:grid-cols-2">
    <Card icon={Wind} title="Napszél sebessége"><Big v={sp == null ? '–' : num(sp)} unit="km/s" />
      <Scale min={250} max={850} v={sp} marks={['250', '450', '650', '850']} bg={`linear-gradient(90deg,${dim('#1E6E8C')},${dim('#00FF9D')} 55%,${dim('#9D4EDD')})`} />
      <p className="mt-3 text-[15px]">{sp == null ? 'Nincs friss adat.' : sp < 400 ? 'Lassú, ez keveset segít.' : sp < 550 ? 'Kicsit gyorsabb az átlagosnál.' : 'Gyors, ez erősíti a sarki fényt.'}</p></Card>
    <Card icon={Magnet} title="Bolygóközi mágneses tér (IMF Bz)"><Big v={bz == null ? '–' : num(bz, Number.isInteger(bz) ? 0 : 1)} unit="nT" />
      <Scale min={-20} max={20} v={bz} marks={['−20 dél', '0', 'észak +20']} bg={`linear-gradient(90deg,${dim('#00FF9D')},var(--color-track) 50%,var(--color-track))`} />
      <p className="mt-3 text-[15px]">{bz == null ? 'Nincs friss adat.' : bz <= -5 ? 'Erősen déli irányú. Ez kedvez a sarki fénynek.' : bz < 0 ? 'Enyhén déli irányú, ez kicsit segít.' : bz === 0 ? 'Semleges irányú.' : 'Északi irányú, ez most gyengíti a sarki fényt.'}</p></Card>
  </div>;
}
