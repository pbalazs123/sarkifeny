// Shared rules: the page (index.html) and the notifier (ertesites/check.mjs) both use this file.
{
const H=36e5;
const LAT=60.39,LON=5.32,SW='https://services.swpc.noaa.gov/';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),utc=t=>Date.parse(/Z|[+-]\d\d:\d\d$/.test(t)?t:t+'Z'),last=d=>Array.isArray(d)?d[d.length-1]:d;
const num=x=>{const n=+x;if(x==null||x===''||!Number.isFinite(n))throw Error('bad value');return n};
function sunAlt(ms) {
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
const dark = ms => clamp((-5 - sunAlt(ms)) / 5);          // 0 at -5°, 1 at -10°
const clear = c => lerp(c, [[20, 1], [50, .75], [75, .4], [90, .15], [100, 0]]);
const at = (list, t, maxGap) => { // latest entry that started at or before t
  let r = null; for (const x of list || []) if (x.t <= t) r = x; else break;
  return r && t - r.t < maxGap ? r : null;
};
const level = s => s >= .55 ? 3 : s >= .4 ? 2 : s >= .12 ? 1 : 0;


const SRC={
  kpNow:[SW+'json/planetary_k_index_1m.json',55e3,d=>{const x=last(d);return{t:utc(x.time_tag),v:num(x.estimated_kp)}}],
  bz:[SW+'products/summary/solar-wind-mag-field.json',55e3,d=>{const x=last(d);return{t:utc(x.time_tag),v:num(x.bz_gsm)}}],
  speed:[SW+'products/summary/solar-wind-speed.json',55e3,d=>{const x=last(d);return{t:utc(x.time_tag),v:num(x.proton_speed)}}],
  kpFc:[SW+'products/noaa-planetary-k-index-forecast.json',6e5,d=>d.map(x=>({t:utc(x.time_tag),v:num(x.kp)}))],
  weather:[`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${LAT}&lon=${LON}`,18e5,d=>d.properties.timeseries.map(x=>({t:utc(x.time),c:num(x.data.instant.details.cloud_area_fraction),temp:x.data.instant.details.air_temperature}))],
  oval:[SW+'json/ovation_aurora_latest.json',6e5,d=>{let over=0,north=0;for(const[lo,la,v]of d.coordinates)if(lo>=3&&lo<=8){if(la===60)over=Math.max(over,v);if(la>=61&&la<=64)north=Math.max(north,v)}return{t:utc(d['Forecast Time']),over,north}}]};
function state(D,now=Date.now()){const freshD=(k,ms)=>{const d=D[k]?.d;return d&&now-d.t<ms?d:null};const kp=freshD('kpNow',27e5),bz=freshD('bz',27e5),sp=freshD('speed',27e5),ov=freshD('oval',2*H),wx=D.weather?.d,fc=D.kpFc?.d,w=at(wx,now,7*H),kpv=kp?.v??at(fc,now,3*H)?.v??null;
  let act=null;if(kpv!=null){act=kpScore(kpv);if(ov)act=act*.6+clamp(Math.max(ov.over*1.5,ov.north)/40)*.4;if(bz)act=clamp(act+(bz.v<=-10?.2:bz.v<=-5?.1:0))}
  const dk=dark(now),score=act==null||!w?null:act*clear(w.c)*dk,hours=[];
  for(let t=Math.floor(now/H)*H,i=0;i<60;i++,t+=H){const k=at(fc,t,3*H),c=at(wx,t,7*H);if(!k||!c)continue;const d=dark(t+H/2),s=i===0&&score!=null?score:kpScore(k.v)*clear(c.c)*d;hours.push({t,d:d>0,s,l:level(s)})}
  return{now,act:act==null?null:level(act),dark:dk>0,level:score==null?null:level(score),kp:kpv,bz:bz?.v??null,speed:sp?.v??null,cloud:w?.c??null,temp:w?.temp??null,dataAt:kp?.t??null,hours}}
globalThis.Sarki={SRC,state,level,sunAlt};
}
