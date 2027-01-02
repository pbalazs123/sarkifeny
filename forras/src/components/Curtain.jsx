import { useEffect, useRef } from 'react';
// The aurora over the horizon. Its height and brightness follow the measured activity, not decoration.
export default function Curtain({ power }) {
  const ref = useRef(), p = useRef(power); p.current = power;
  useEffect(() => {
    const c = ref.current, g = c.getContext('2d'), W = c.width = 240, H = c.height = 120, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bands = [['0,255,157', .62, 1, 0], ['0,180,216', .5, .7, 2.1], ['157,78,221', .36, .85, 4.2]];
    let raf = 0, last = 0, seen = true;
    const draw = ms => {
      const t = ms / 1000, a = .1 + .9 * p.current; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
      for (const [rgb, base, k, ph] of bands) for (let x = 0; x < W; x += 2) {
        const y = H * (base + .28) + 9 * Math.sin(x / 31 + t * .22 + ph) + 5 * Math.sin(x / 13 - t * .31 + ph * 2);
        const h = (22 + 62 * a) * k * (.62 + .38 * Math.sin(x / 9 + t * .7 + ph) * Math.sin(x / 23 - t * .4)), l = a * .34 * (.55 + .45 * Math.sin(x / 19 + t * .5 + ph));
        const s = g.createLinearGradient(0, y - h, 0, y + 4); s.addColorStop(0, `rgba(${rgb},0)`); s.addColorStop(.8, `rgba(${rgb},${l})`); s.addColorStop(1, `rgba(${rgb},0)`);
        g.fillStyle = s; g.fillRect(x, y - h, 2, h + 4);
      }
    };
    const loop = ms => { raf = requestAnimationFrame(loop); if (!seen || ms - last < 50) return; last = ms; draw(ms); };
    draw(4000); if (still) { const t = setInterval(() => draw(4000), 5000); return () => clearInterval(t); }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }); io.observe(c); raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);
  return <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
    <canvas ref={ref} className="absolute inset-x-0 top-0 w-full h-full blur-[6px]" />
    <svg viewBox="0 0 1200 160" preserveAspectRatio="none" className="absolute bottom-0 w-full h-24 sm:h-32"><path fill="#0a1230" d="M0 160V92l90-34 70 30 120-62 95 54 80-28 130 58 110-74 125 66 90-34 120 48 90-40 80 26v58z" /><path fill="#050814" d="M0 160v-38l140-22 150 30 160-34 190 36 170-30 180 28 210-24v54z" /></svg>
  </div>;
}
