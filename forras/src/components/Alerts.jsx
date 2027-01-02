import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { blocked, current, turnOff, turnOn } from '../services/push.js';
export function Alerts() {
  const [code, setCode] = useState(null), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false), [done, setDone] = useState(false), no = blocked();
  useEffect(() => { current().then(setCode).catch(console.warn); }, []);
  const flip = async () => { setBusy(true); setMsg(''); try { if (code) { await turnOff(); setCode(null); setMsg('Kikapcsolva. Nem jön több értesítés.'); } else setCode(await turnOn()); } catch (e) { console.warn(e); setMsg(/^[A-ZÁÉÍÓÖŐÚÜŰ].*\.$/.test(e.message) && e.message.includes('kapcsol') ? e.message : 'Nem sikerült. Próbáld újra később.'); } setBusy(false); };
  const copy = async () => { try { await navigator.clipboard.writeText(code); } catch { const t = document.getElementById('kod'); t.focus(); t.select(); document.execCommand('copy'); } setDone(true); setTimeout(() => setDone(false), 2000); };
  return <div className="glass p-5"><div className="flex items-start justify-between gap-4"><p id="ertlabel" className="text-lg font-semibold">Értesítés kérése, ha a KP-index eléri a 4-et</p>
    <button role="switch" aria-checked={!!code} aria-labelledby="ertlabel" disabled={busy || !!no} onClick={flip} className={`shrink-0 w-16 h-9 rounded-full p-1 transition-colors disabled:opacity-40 ${code ? 'bg-emerald' : 'bg-white/20'}`}><i className={`block size-7 rounded-full bg-ink transition-transform ${code ? 'translate-x-7 bg-night!' : ''}`} /></button></div>
    <p className="mt-2 text-[15px] text-mute">Akkor is szólunk, ha Bergenben jó az esély. Éjfél után csak nagyon jó esélynél.</p>
    {(no || msg) && <p role="status" className="mt-3 text-warn">{no || msg}</p>}
    {code && <div className="mt-4"><p>Küldd el ezt a kódot annak, aki az oldalt kezeli. Addig nem jön értesítés. Másnak ne add oda.</p><textarea id="kod" readOnly rows={3} value={code} aria-label="Értesítési kód" className="mt-3 w-full rounded-xl bg-night/70 border border-white/12 p-3 text-base break-all" /><button className="pill pill-go mt-2" onClick={copy}>{done ? <Check size={18} /> : <Copy size={18} />}{done ? 'Másolva' : 'Kód másolása'}</button></div>}
  </div>;
}
