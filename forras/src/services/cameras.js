// Camera pictures. To move to the official Windy Webcams API, replace url() with a lookup of
// https://api.windy.com/webcams/api/v3/webcams/{windyId}?include=images (header x-windy-api-key).
// Its free image links expire after 10 minutes, and a key in this page would be public, so call it from a small server.
const L = (id, size) => `https://www.yr.no/webcams/1/${size}/${id}.jpg?`;
const W = (id, size) => `https://www.yr.no/webcams/8/${size}/${id}.jpg?v=2&`;
const c = (place, region, lat, lon, tz, views, featured) => ({ id: place, place, region, lat, lon, tz, featured, views: views.map(([label, kind, id]) => ({ label, windyId: kind === W ? id : null, url: (size = 1200) => kind(id, size) })) });
const NO = 'Europe/Oslo', HU = 'Europe/Budapest';
export const CAMERAS = [
  c('Tromsø', 'Norvégia', 69.65, 18.96, NO, [['Észak', L, 'tromso/1'], ['Nyugat', L, 'tromso/2']], true),
  c('Abisko', 'Svédország', 68.35, 18.82, 'Europe/Stockholm', [['Falu', W, 1793919717], ['Északnyugat', W, 1676843894]], true),
  c('Rovaniemi', 'Finnország', 66.5, 25.73, 'Europe/Helsinki', [['Mikulásfalva', W, 1793920091], ['Északkelet', W, 1309097534]], true),
  c('Reykjavík', 'Izland', 64.15, -21.94, 'Atlantic/Reykjavik', [['Észak', W, 1761662934], ['Nyugat', W, 1761662691]], true),
  c('Bergen', 'Norvégia', 60.39, 5.32, NO, [['Észak', L, 'enbg/1'], ['Északkelet', L, 'enbg/2'], ['Kikötő', W, 1628086074]], true),
  c('Voss', 'Norvégia', 60.63, 6.42, NO, [['Északkelet', L, 'voss/2'], ['Nyugat', L, 'voss/1']]),
  c('Stavanger', 'Norvégia', 58.97, 5.73, NO, [['Északkelet', L, 'ullandhaug/3'], ['Északnyugat', W, 1656509771]]),
  c('Oslo', 'Norvégia', 59.91, 10.75, NO, [['Északnyugat', L, 'uio/2'], ['Kikötő', W, 1337867816]]),
  c('Ålesund', 'Norvégia', 62.47, 6.15, NO, [['Nyugat', L, 'aalesund/2'], ['Kikötő', W, 1498767723]]),
  c('Trondheim', 'Norvégia', 63.43, 10.4, NO, [['Északnyugat', L, 'entr/3'], ['Északkelet', L, 'entr/2'], ['Hegy, észak', L, 'vassfjellet/1']]),
  c('Budapest', 'Magyarország', 47.5, 19.04, HU, [['Égbolt', W, 1216305611], ['Duna', W, 1294221464]]),
  c('Győr', 'Magyarország', 47.69, 17.63, HU, [['Győr', W, 1637192114]]),
  c('Szeged', 'Magyarország', 46.25, 20.15, HU, [['Szeged', W, 1636823877]]),
  c('Debrecen', 'Magyarország', 47.53, 21.63, HU, [['Debrecen', W, 1620245351]]),
  c('Miskolc', 'Magyarország', 48.1, 20.78, HU, [['Miskolc', W, 1676149344]]),
];
