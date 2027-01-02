// Realistic sample data in the same shape as the live sources. Shown only on ?minta=1, always with a notice.
const H = 36e5, iso = t => new Date(t).toISOString().slice(0, 19);
export async function sampleSource(u) {
  const now = Date.now(), h0 = Math.floor(now / H) * H;
  if (u.includes('planetary_k_index_1m')) return [{ time_tag: iso(now - 12e4), estimated_kp: 5.33 }];
  if (u.includes('mag-field')) return [{ bz_gsm: -8, time_tag: iso(now - 12e4) + 'Z' }];
  if (u.includes('wind-speed')) return [{ proton_speed: 612, time_tag: iso(now - 12e4) + 'Z' }];
  if (u.includes('k-index-forecast')) { const b = Math.floor(now / (3 * H)) * 3 * H; return Array.from({ length: 28 }, (_, i) => ({ time_tag: iso(b + (i - 1) * 3 * H), kp: +(3.2 + 2.1 * Math.cos(i / 3.1) + .4 * Math.sin(i * 2)).toFixed(2) })); }
  if (u.includes('ovation')) { const c = []; for (let lo = 0; lo < 360; lo++) for (let la = 45; la <= 89; la++) { const m = 67 - 3 * Math.cos((lo - 20) * Math.PI / 180), v = Math.round(78 * Math.exp(-(((la - m) / 3.6) ** 2)) * (.72 + .28 * Math.cos((lo - 10) * Math.PI / 180))); c.push([lo, la, v]); } return { 'Forecast Time': iso(now) + 'Z', coordinates: c }; }
  if (u.includes('met.no')) { const la = +u.match(/lat=([-\d.]+)/)[1]; return { properties: { timeseries: Array.from({ length: 80 }, (_, i) => { const c = Math.max(0, Math.min(100, 30 + 32 * Math.sin(i / 7 + la))); return { time: iso(h0 + i * H) + 'Z', data: { instant: { details: { cloud_area_fraction: c, air_temperature: 8 - (la - 47) * .55 + 2.5 * Math.cos(i / 24 * 6.28), wind_speed: 3.5 + Math.sin(i / 5) * 2 } }, next_1_hours: { summary: { symbol_code: c > 60 ? 'cloudy' : 'fair_night' }, details: { precipitation_amount: 0 } } } }; }) } }; }
  if (u.includes('open-meteo')) return Array.from({ length: 91 }, (_, i) => ({ current: { cloud_cover: Math.round(50 + 50 * Math.sin(i / 4)) } }));
  throw Error('no sample for ' + u);
}
