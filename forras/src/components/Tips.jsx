import { Camera, Shirt } from 'lucide-react';
import { deg, feels } from '../lib/format.js';
const wear = t => t <= -15 ? ['Gyapjú aláöltözet, polár és vastag pehelykabát', 'Bélelt nadrág és magas szárú téli bakancs', 'Vékony kesztyű az ujjatlan alá, sapka és arcvédő', 'Óránként melegedj be, a bőr gyorsan kihűl'] : t <= -5 ? ['Meleg aláöltözet, polár és szélálló kabát', 'Bélelt bakancs és vastag zokni', 'Sapka, sál és meleg kesztyű', 'Vigyél kézmelegítőt és forró teát'] : t <= 5 ? ['Réteges ruha és szélálló kabát', 'Vízálló cipő, mert a talaj vizes vagy jeges lehet', 'Sapka és kesztyű, mert sokat fogsz állni'] : ['Meleg pulóver és könnyű kabát', 'Zárt cipő', 'Egy plusz réteg, mert éjjel lehűl a levegő'];
const shoot = (t, a) => ['Használj állványt, vagy támaszd meg a telefont', a >= 3 ? 'Erős fénynél rövidebb zár: 2–5 másodperc, ISO 800–1600' : 'Halvány fénynél hosszabb zár: 10–15 másodperc, ISO 1600–3200', 'Telefonon válaszd az éjszakai módot, és kapcsold ki a vakut', ...(t <= 0 ? ['Tartsd a tartalék akkut a belső zsebedben, a hideg lemeríti', 'Hazaérve hagyd a gépet a táskában fél óráig, hogy ne párásodjon be'] : ['Élesíts kézzel egy távoli fényre vagy csillagra'])];
const List = ({ icon: I, title, items }) => <div className="glass p-5"><h3 className="flex items-center gap-2 text-lg font-semibold"><I size={20} className="text-emerald" />{title}</h3><ul className="mt-3 space-y-2 list-disc pl-5 marker:text-emerald">{items.map(x => <li key={x}>{x}</li>)}</ul></div>;
export default function Tips({ f }) {
  const w = f.wx, t = w ? feels(w.temp, w.w) : 0;
  return <><List icon={Shirt} title={w ? `Öltözködés ${deg(t)} hőérzethez` : 'Öltözködés'} items={wear(t)} /><List icon={Camera} title="Fotózás" items={shoot(t, f.act)} /></>;
}
