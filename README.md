# Stjær Spillet: minispil

Små spil til [stjaerspillet.dk](https://stjaerspillet.dk), ét pr. sted på kortet. Hvert spil er en statisk side på sit eget
subdomæne (fx `kirken.stjaerspillet.dk`). Portalen står for login, profiler og gemt indhold; spillene har ingen database,
ingen hemmeligheder og intet byggetrin.

```
shared/      fælles for alle spil: topbjælke (stjaer-ui), lyde (stjaer-lyd) og udseende
skabelon/    det mindste spil: kopiér mappen for at lave et nyt
<spil>/      ét spil pr. mappe: index.html, style.css, game.js, Dockerfile
docker/      fælles nginx-opsætning
tools/       lokal server og licenstjek
tests/       fælles tests; et spils egne tests ligger i spillets mappe som *.test.mjs
```

## Kør lokalt

```
npm install          # kun til tests (Playwright)
npm start skabelon   # http://127.0.0.1:8080/
npm test             # regler + browser i telefon- og iPad-størrelse
npm run licenstjek
```

## Nyt spil

Se [docs/nyt-spil.md](docs/nyt-spil.md). Kort: kopiér `skabelon/`, ret navnet i `Dockerfile`, opret en Coolify-app og sæt
tre miljøvariabler på portalen.

## Regler

- Børnene er 7 til 8 år og kan ikke nødvendigvis læse: brug billeder, farver og lyd, ikke tekst.
- Knapper er mindst 48 px, og intet scroller vandret på telefon og iPad. Testene tjekker det.
- Alt er gratis og open source. Ingen tredjeparts-scripts, trackere eller annoncer. `tools/licenstjek.mjs` håndhæver det i CI.
- Ren HTML, CSS, SVG og JavaScript. Phaser (MIT) som én fil i spillets `vendor/` kun hvor der er brug for bevægelse og fysik,
  og så skal filen stå i `TREDJEPART.json`.
