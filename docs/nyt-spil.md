# Sådan laver du et nyt minispil

Portalens side af sagen (login, `Stjaer.mig()`, gem og hent indhold) står i portal-repoets `docs/spil-guide.md`.

## 1. Mappen

1. Kopiér `skabelon/` til en mappe med spillets navn: ét ord med små bogstaver, tal og bindestreg (fx `soeen`).
   Mappens navn bliver spillets adresse: `https://stjaerspillet.dk/spil/<spil>/`.
2. Byg spillet i `index.html`, `style.css` og `game.js`. Regler, der kan testes uden skærm, lægges i en fil for sig
   (se `kirken/logic.js`) med tests i `<spil>/<navn>.test.mjs`.
3. Følg [spil-regler.md](spil-regler.md): relative stier, præfiks på alt i `localStorage`, intet manifest og ingen service worker.

## 2. Det fælles

```html
<link rel="stylesheet" href="../shared/stjaer-ui.css" />
<header class="sj-top" id="top"></header>
...
<script src="/sdk/stjaer.js"></script>
<script src="../shared/stjaer-lyd.js"></script>
<script src="../shared/stjaer-ui.js"></script>
```

```js
// Topbjælken: hjem til kortet, lyd til/fra og spillerens figur (eller en log ind-knap).
StjaerUI.start(document.getElementById("top")).then(function (mig) {
  // mig.player er null uden login. Spillet skal kunne spilles alligevel.
});
StjaerLyd.klokke(392);   // en klokketone (Hz)
StjaerLyd.tryk(); StjaerLyd.rigtigt(); StjaerLyd.forkert();
```

- Knapper: `class="sj-btn"`, og `sj-btn sj-btn-go` til den ene store start-knap. Sæt altid `aria-label`.
- Bundbjælke: `<footer class="sj-bottom">`.
- Siden har en streng Content-Security-Policy: ingen `style="..."` i HTML eller i SVG, du sætter ind med `innerHTML`.
  Brug klasser og attributter (`fill`, `transform`), eller sæt stil fra JavaScript med `el.style`.

## 3. Coolify

Der er intet at oprette. Alle spil i repoet ligger i én Coolify-app, `mini-games`, med domænet
`https://stjaerspillet.dk/spil`. Den bygges fra `Dockerfile` i roden og deployes af sig selv, når `main` ændres.
En ny mappe med en `index.html` er derfor live på `/spil/<spil>/`, så snart PR'en er merget.

## 4. Kortet

Giv portalen tre miljøvariabler og genstart den (næste ledige nummer i stedet for `0`):

```
FrontPage__Games__0__Place=kirken
FrontPage__Games__0__Name=Klokkeringeren
FrontPage__Games__0__Url=/spil/kirken/
```

## 5. Før en PR merges

- `npm test` (også regeltjekket i `tests/regler.test.mjs`) og `npm run licenstjek` er grønne.
- Spillet er prøvet i telefon- og iPad-størrelse, med og uden login.
