# Stjær Spillet: minispil

Små spil til [stjaerspillet.dk](https://stjaerspillet.dk), ét pr. sted på kortet. Hvert spil er en statisk side under sin egen
sti på samme domæne som portalen (fx `stjaerspillet.dk/spil/kirken/`), så en installeret app på iPad aldrig forlader domænet.
Reglerne for det står i [docs/spil-regler.md](docs/spil-regler.md). Portalen står for login, profiler og gemt indhold; spillene har ingen database,
ingen hemmeligheder og intet byggetrin.

```
shared/      fælles for alle spil: top med tilbage-pil og burgermenu (stjaer-top, stjaer-ui), lyde (stjaer-lyd) og udseende
skabelon/    det mindste spil: kopiér mappen for at lave et nyt
<spil>/      ét spil pr. mappe: index.html, style.css, game.js
docker/      fælles nginx-opsætning (alle spil ligger i én container, se Dockerfile)
tools/       lokal server og licenstjek
tests/       fælles tests; et spils egne tests ligger i spillets mappe som *.test.mjs
```

## Kør lokalt

```
npm install          # kun til tests (Playwright)
npm start skabelon   # http://127.0.0.1:8080/spil/skabelon/
npm test             # regler + browser i telefon- og iPad-størrelse
npm run licenstjek
```

## Nyt spil

Se [docs/nyt-spil.md](docs/nyt-spil.md). Kort: kopiér `skabelon/`, følg [docs/spil-regler.md](docs/spil-regler.md)
og sæt tre miljøvariabler på portalen.

## Regler

- Alle spil følger [docs/spil-regler.md](docs/spil-regler.md): ét domæne, relative stier, præfiks på lager i browseren,
  intet manifest og ingen service worker.
- Børnene er 7 til 8 år og kan ikke nødvendigvis læse: brug billeder, farver og lyd, ikke tekst.
- Knapper er mindst 48 px, og intet scroller vandret på telefon og iPad. Testene tjekker det.
- Alt er gratis og open source. Ingen tredjeparts-scripts, trackere eller annoncer. `tools/licenstjek.mjs` håndhæver det i CI.
- Ren HTML, CSS, SVG og JavaScript. Phaser (MIT) som én fil i spillets `vendor/` kun hvor der er brug for bevægelse og fysik,
  og så skal filen stå i `TREDJEPART.json`.
