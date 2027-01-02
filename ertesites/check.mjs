// Run by .github/workflows/ertesites.yml. Sends a push when the page's own rules say it is worth looking.
// This repository's logs are public: never print the codes, endpoints or error bodies.
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import * as webpush from 'web-push';
import '../core.js';

const PAGE = 'https://pbalazs123.github.io/sarkifeny/', STATE = 'last-alert.json';
const H = 36e5, now = Date.now(), test = process.env.TEST === 'true';
const out = (k, v) => process.env.GITHUB_OUTPUT && appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`);

const phones = [];
for (const c of (process.env.PUSH_PHONES || '').split(/[\s,]+/).filter(Boolean)) {
  try {
    if (!c.startsWith('SF1.')) throw 0;
    const p = JSON.parse(Buffer.from(c.slice(4), 'base64url').toString());
    if (!p.s?.endpoint || !p.s.keys?.auth || !p.p || !p.d) throw 0;
    phones.push(p);
  } catch { console.log(`Code ${phones.length + 1} is not complete. Copy it again from the phone.`); process.exitCode = 1; }
}
if (!phones.length) { console.log('No phone codes in the PUSH_PHONES secret yet. Nothing to do.'); if (test) process.exitCode = 1; process.exit(); }

async function decide() {
  if (test) return { title: 'Teszt: működik az értesítés', body: 'Így szólunk majd, ha érdemes kinézni.' };
  if (Sarki.sunAlt(now) > -5) { console.log('Not dark.'); return null; }
  const D = {};
  await Promise.all(Object.entries(Sarki.sources()).map(async ([k, [url, , parse]]) => {
    for (let i = 0; i < 2 && !D[k]; i++) try {
      const r = await fetch(url, { headers: { 'user-agent': 'sarkifeny/1.0 ' + PAGE }, signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw Error('HTTP ' + r.status);
      D[k] = { d: parse(await r.json()) };
    } catch (e) { console.log(k, 'failed:', e.message); }
  }));
  const s = Sarki.state(D, Sarki.BERGEN, now);
  const fmt = (t, o) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Oslo', hourCycle: 'h23', ...o }).format(t);
  const hour = +fmt(now, { hour: '2-digit' }), night = fmt(now - 12 * H, {});
  console.log(`level ${s.level}, Kp ${s.kp}, cloud ${s.cloud}%, ${hour}h`);
  let last = {}; try { last = JSON.parse(readFileSync(STATE, 'utf8')); } catch {}
  const sent = last.night === night ? last.level : 0;
  const need = hour < 12 ? 3 : 2;                       // after midnight: only when very good
  if (s.level == null || s.level < need || s.level <= sent) {
    // KP rule, for phones whose code has k: once a night, only before midnight, even under clouds.
    if (s.kp == null || hour < 12 || last.night === night) return null;
    const c = s.cloud == null ? '' : s.cloud < 60 ? ' Nézz észak felé, sötét helyről.' : ' Most felhős az ég, figyeld a réseket.';
    return { kp: s.kp, title: 'A KP-index elérte a 4-et', body: `Most ${s.kp.toFixed(1).replace('.', ',')}. Bergenben látszhat a sarki fény.${c}`, save: { night, level: 0 } };
  }
  return {
    title: s.level === 3 ? 'Menj ki most!' : 'Érdemes kinézni!',
    body: s.level === 3 ? 'Nagyon jó esély van sarki fényre. Nézz észak felé, sötét helyről.' : 'Jó esély van sarki fényre. Nézz észak felé, sötét helyről.',
    save: { night, level: s.level },
  };
}

const msg = await decide();
if (!msg) console.log('No alert.');
else {
  let ok = 0;
  const to = msg.kp == null ? phones : phones.filter(p => p.k && msg.kp >= p.k);
  for (const [i, p] of to.entries()) {
    try {
      await webpush.sendNotification(p.s, JSON.stringify({ title: msg.title, body: msg.body }), {
        vapidDetails: { subject: PAGE, publicKey: p.p, privateKey: p.d }, TTL: 3600, urgency: 'high', topic: 'sarkifeny', timeout: 20000,
      });
      ok++;
    } catch (e) {
      const c = e.statusCode;
      console.log(`Phone ${i + 1}: not sent (${c || 'network error'}).` + (c === 404 || c === 410 ? ' The subscription has ended: make a new code on that phone.' : ''));
      process.exitCode = 1;                             // GitHub emails the owner about a failed run
    }
  }
  console.log(`Sent to ${ok} of ${to.length}.`);
  if (ok && msg.save) { writeFileSync(STATE, JSON.stringify(msg.save)); out('sent', 'true'); }
}
