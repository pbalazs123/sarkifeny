// Quick picks and offline search. Any other town comes from the Open-Meteo geocoder (services/geo.js).
export const PLACES = [
  ['Bergen', 'Norvégia', 60.39, 5.32, 'Europe/Oslo'], ['Tromsø', 'Norvégia', 69.65, 18.96, 'Europe/Oslo'],
  ['Reykjavík', 'Izland', 64.15, -21.94, 'Atlantic/Reykjavik'], ['Abisko', 'Svédország', 68.35, 18.82, 'Europe/Stockholm'],
  ['Budapest', 'Magyarország', 47.5, 19.04, 'Europe/Budapest'], ['Rovaniemi', 'Finnország', 66.5, 25.73, 'Europe/Helsinki'],
  ['Oslo', 'Norvégia', 59.91, 10.75, 'Europe/Oslo'], ['Trondheim', 'Norvégia', 63.43, 10.4, 'Europe/Oslo'],
  ['Alta', 'Norvégia', 69.97, 23.27, 'Europe/Oslo'], ['Kiruna', 'Svédország', 67.86, 20.23, 'Europe/Stockholm'],
].map(([name, country, lat, lon, tz]) => ({ name, country, lat, lon, tz, cc: { Norvégia: 'NO', Izland: 'IS', Svédország: 'SE', Magyarország: 'HU', Finnország: 'FI' }[country] }));
export const BERGEN = PLACES[0];
