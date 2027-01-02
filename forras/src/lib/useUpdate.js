import { useMinute } from './useAurora.js';
// Reloads an open page once when a newer <meta name="version"> is published. Raise it in index.html on every release.
const VER = +document.querySelector('meta[name=version]').content; let at = 0;
export function useUpdate() {
  useMinute(async () => {
    if (Date.now() - at < 3e5) return; at = Date.now();
    try { const r = await fetch('./', { cache: 'reload' }), v = r.ok && (await r.text()).match(/name="version" content="(\d+)"/)?.[1]; if (v && +v > VER && sessionStorage.upd !== v) { sessionStorage.upd = v; location.reload(); } } catch { /* offline */ }
  }, []);
}
