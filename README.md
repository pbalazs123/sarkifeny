# AuroraFigyelő

Sarki fény megfigyelés és előrejelzés. Élő oldal: https://pbalazs123.github.io/sarkifeny/

- `forras/` – React + Tailwind forráskód. Fordítás: `npm ci && npm run build` (a gyökérbe ír: `index.html`, `assets/`). Kiadáskor emeld a `version` számot a `forras/index.html` fájlban.
- `forras/src/services/` – adatforrások: `live.js` (NOAA SWPC, MET Norway/Yr, Open-Meteo), `cameras.js` (kameraképek, Windy-azonosítókkal), `geo.js` (helymeghatározás, városkereső), `sample.js` (mintaadatok, megnyitás: `?minta=1`).
- `core.js` – a becslés közös szabályai az oldalnak és az értesítőnek.
- `ertesites/` – az értesítő, amit a GitHub időzítve futtat.
