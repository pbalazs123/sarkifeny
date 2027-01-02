// Shared rules: the page (index.html) and the notifier (ertesites/check.mjs) both use this file.
{
const H=36e5;
const BERGEN={lat:60.39,lon:5.32},SW='https://services.swpc.noaa.gov/';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),utc=t=>Date.parse(/Z|[+-]\d\d:\d\d$/.test(t)?t:t+'Z'),last=d=>Array.isArray(d)?d[d.length-1]:d;
const num=x=>{const n=+x;if(x==null||x===''||!Number.isFinite(n))throw Error('bad value');return n};
function sunAlt(ms, { lat: LAT, lon: LON } = BERGEN) {
  const r = Math.PI / 180, d = ms / 864e5 - 10957.5;
  const g = (357.529 + 0.98560028 * d) * r, q = 280.459 + 0.98564736 * d;
  const l = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * r, e = 23.439 * r;
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), dec = Math.asin(Math.sin(e) * Math.sin(l));
  const ha = (18.697374558 + 24.06570982441908 * d) * 15 * r + LON * r - ra;
  return Math.asin(Math.sin(LAT * r) * Math.sin(dec) + Math.cos(LAT * r) * Math.cos(dec) * Math.cos(ha)) / r;
}
const lerp = (x, pts) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [a, b] = pts[i - 1], [c, d] = pts[i]; return b + (d - b) * (x - a) / (c - a);
  }
  return pts.at(-1)[1];
};
const kpScore = k => lerp(k, [[1, 0], [2, .15], [3, .4], [4, .7], [5, .9], [6, 1]]);
const dark = (ms, p) => clamp((-5 - sunAlt(ms, p)) / 5);          // 0 at -5°, 1 at -10°
// Aurora follows magnetic latitude, so Kp is converted to what it would mean in Bergen:
// the oval moves about 2 degrees south per Kp step, and very strong storms are also seen from further away.
const mlat = p => { const r = Math.PI / 180, a = 80.8 * r, f = p.lat * r; return Math.asin(Math.sin(f) * Math.sin(a) + Math.cos(f) * Math.cos(a) * Math.cos((p.lon + 72.7) * r)) / r; };
const score = (k, p) => kpScore(k + Math.min(3, (mlat(p) - mlat(BERGEN)) / 2) + Math.max(0, k - 6) * .7);
const needKp = p => { for (let k = 0; k <= 9; k += .5) if (score(k, p) >= .15) return k; return null; };
const clear = c => lerp(c, [[20, 1], [50, .75], [75, .4], [90, .15], [100, 0]]);
const at = (list, t, maxGap) => { // latest entry that started at or before t
  let r = null; for (const x of list || []) if (x.t <= t) r = x; else break;
  return r && t - r.t < maxGap ? r : null;
};
// NOAA's file can lack the current day for a while after midnight UTC: bridge such a gap from both sides.
const kpAt = (list, t) => {
  const x = at(list, t, 3 * H); if (x) return x;
  let a = null, b = null; for (const y of list || []) if (y.t <= t) a = y; else { b = y; break; }
  return a && b && b.t - a.t <= 36 * H ? { t, v: a.v + (b.v - a.v) * (t - a.t) / (b.t - a.t) } : null;
};
const level = s => s >= .55 ? 3 : s >= .4 ? 2 : s >= .12 ? 1 : 0;


// NOAA's minute value restarts from 0 every 3 hours and climbs as the period fills up.
// For the first 90 minutes the end of the previous period still counts, whichever is higher.
const kpMeasured=d=>{const x=last(d),t=utc(x.time_tag),start=Math.floor(t/(3*H))*3*H;let v=num(x.estimated_kp);
  if(t-start<1.5*H){const p=d.findLast(y=>utc(y.time_tag)<start);if(p&&start-utc(p.time_tag)<H)v=Math.max(v,num(p.estimated_kp))}return{t,v}};
const sources=(p=BERGEN)=>{const la0=Math.floor(p.lat),lo0=Math.round(p.lon);return{
  kpNow:[SW+'json/planetary_k_index_1m.json',55e3,kpMeasured],
  bz:[SW+'products/summary/solar-wind-mag-field.json',55e3,d=>{const x=last(d);return{t:utc(x.time_tag),v:num(x.bz_gsm)}}],
  speed:[SW+'products/summary/solar-wind-speed.json',55e3,d=>{const x=last(d);return{t:utc(x.time_tag),v:num(x.proton_speed)}}],
  kpFc:[SW+'products/noaa-planetary-k-index-forecast.json',6e5,d=>d.map(x=>({t:utc(x.time_tag),v:num(x.kp)}))],
  weather:[`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${p.lat.toFixed(2)}&lon=${p.lon.toFixed(2)}`,18e5,d=>d.properties.timeseries.map(({time,data:{instant:{details:i},next_1_hours:a,next_6_hours:b}})=>({t:utc(time),c:num(i.cloud_area_fraction),temp:i.air_temperature,w:i.wind_speed,sym:(a||b)?.summary?.symbol_code,mm:a?.details?.precipitation_amount??null}))],
  oval:[SW+'json/ovation_aurora_latest.json',6e5,d=>{let over=0,north=0;for(const[lo,la,v]of d.coordinates)if(Math.abs((lo-lo0+540)%360-180)<=3){if(la===la0)over=Math.max(over,v);if(la>la0&&la<=la0+4)north=Math.max(north,v)}return{t:utc(d['Forecast Time']),over,north}}]}};
function state(D,p=BERGEN,now=Date.now(),n=60){const freshD=(k,ms)=>{const d=D[k]?.d;return d&&now-d.t<ms?d:null};const kp=freshD('kpNow',27e5),bz=freshD('bz',27e5),sp=freshD('speed',27e5),ov=freshD('oval',2*H),wx=D.weather?.d,fc=D.kpFc?.d,w=at(wx,now,7*H),kpv=kp?.v??kpAt(fc,now)?.v??null;
  let act=null;if(kpv!=null){act=score(kpv,p);if(ov)act=act*.6+clamp(Math.max(ov.over*1.5,ov.north)/40)*.4;if(bz)act=clamp(act+(bz.v<=-10?.2:bz.v<=-5?.1:0))}
  const dk=dark(now,p),sc=act==null||!w?null:act*clear(w.c)*dk,hours=[];
  for(let t=Math.floor(now/H)*H,i=0;i<n;i++,t+=H){const k=kpAt(fc,t),c=at(wx,t,7*H);if(!k||!c)continue;const d=dark(t+H/2,p),s=i===0&&sc!=null?sc:score(k.v,p)*clear(c.c)*d;hours.push({t,d:d>0,s,l:level(s),kp:k.v,c:c.c,temp:c.temp})}
  return{now,score:sc,act:act==null?null:level(act),dark:dk>0,level:sc==null?null:level(sc),kp:kpv,bz:bz?.v??null,speed:sp?.v??null,cloud:w?.c??null,wx:w,next:(wx||[]).filter(x=>x.t>now-H&&x.t<now+12*H),dataAt:kp?.t??null,hours}}
globalThis.Sarki={BERGEN,sources,state,sunAlt,needKp,mlat};
}
