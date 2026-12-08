# Regler for alle spil på stjaerspillet.dk

Alle spil ligger på **ét domæne** under hver sin sti:

```
https://stjaerspillet.dk/                 portalen (kortet, login, Min side, API)
https://stjaerspillet.dk/spil/<spil>/     ét spil, fx /spil/kirken/ eller /spil/aos/
https://stjaerspillet.dk/spil/shared/     fælles filer for spillene i mini-games
```

Grunden er iPad og telefon: installeres siden på hjemmeskærmen, viser iOS en browserbjælke, så snart man forlader
domænet (også til et subdomæne). På ét domæne bliver man i appen hele vejen.

Reglerne gælder alle nuværende og fremtidige spil, også dem i deres eget repo (Borgvogterne, Age of Stjær).
`tests/regler.test.mjs` håndhæver dem, der kan tjekkes automatisk, for spillene i dette repo.

## 1. Navn og adresse

- `<spil>` er ét ord med små bogstaver, tal og bindestreg (fx `kirken`, `aos`). Det er både mappen, stien og spillets
  navn i portalens indholdslager. Skift det ikke, når spillet først har gemt indhold.
- Reserverede navne: `shared`, `docker`, `sdk`, `api`.
- Spillets adresse ender altid på `/`: `/spil/<spil>/`. Link aldrig til `/spil/<spil>` uden skråstreg.
- Ingen subdomæner. `<spil>.stjaerspillet.dk` bruges ikke længere.

## 2. Stier: relative til spillet, absolutte kun til portalen

Spillet må ikke vide, hvor det ligger. Det skal virke uændret under `/spil/<spil>/` og på en lokal testserver.

- Egne filer hentes med **relative** stier: `style.css`, `img/fisk.svg`, `vendor/phaser.min.js`, `../shared/stjaer-ui.js`.
  Det gælder HTML (`src`, `href`), CSS (`url(...)`), JavaScript (`fetch`, `new Image()`, `import`, lyd) og Phaser (`this.load.*`).
- Aldrig `/assets/...`, `/shared/...` eller `/` + noget til egne filer, og aldrig `<base href>`.
- Aldrig en fuld adresse med domæne (`https://stjaerspillet.dk/...`, `https://<spil>.stjaerspillet.dk/...`) i koden.
- Portalen er det eneste, der hentes med sti fra roden:
  - `/sdk/stjaer.js` (hjælperen `Stjaer`)
  - `/api/v1/...` (kun gennem `Stjaer`, se punkt 4)
  - `/` (hjem til kortet), `/log-ind`, `/profil/vaelg` (brug `Stjaer.logInd()` og `Stjaer.skiftSpiller()`)
- Routing inde i spillet sker med `?query` eller `#hash` på spillets egen adresse, ikke med nye stier.
- Har spillet et byggetrin (Vite o.l.), skal det bygges med relativ base (`base: "./"`).

## 3. Lager i browseren deles af alle spil

På ét domæne deler portalen og alle spil `localStorage`, `sessionStorage`, IndexedDB, Cache Storage og cookies.
Uden præfiks overskriver spillene hinanden.

- `localStorage` og `sessionStorage`: nøgler hedder `stjaer:<spil>:<navn>`, fx `stjaer:soeen:rekord`.
  Hører det til en spiller, så tag profilens id med: `stjaer:soeen:<player.id>:rekord`.
- IndexedDB-databaser, Cache Storage og `BroadcastChannel`: navnet begynder med `stjaer-<spil>-`.
- Brug aldrig `localStorage.clear()`, `sessionStorage.clear()` eller sletning af alle databaser. Slet kun egne nøgler.
- Læs og ret ikke andres nøgler. Eneste fælles nøgle er `stjaer:lyd-slukket` (`"1"` = lyd slået fra), som portalen og
  alle spil deler, så lyden er slået fra overalt. Brug `StjaerLyd` eller læs nøglen; opfind ikke din egen.
- Spil sætter ingen cookies. Portalens cookies (`stj_*`) er HttpOnly og må ikke røres.
- Pak al adgang ind i `try/catch`: i privat vindue kan lageret mangle.

## 4. Login og portalens API

- Hent hjælperen med `<script src="/sdk/stjaer.js"></script>` og brug `Stjaer.mig()`, `Stjaer.gem(...)`, `Stjaer.hent(...)` osv.
  (se portal-repoets `docs/spil-guide.md` og `docs/portal-api-for-spil.md`).
- Kald er same-origin: ingen CORS, ingen `credentials: "include"` på egne `fetch`, ingen origin-tjek i spillet.
- `Stjaer` finder selv spillets navn ud fra stien (`/spil/<spil>/`) og sender det med i headeren `X-Stjaer-Spil`.
  Kalder spillet API'et uden om `Stjaer`, skal det selv sende den header.
- Spillet skal kunne spilles uden login, og når portalen er nede eller langsom.
- Spillet har ingen egen login, ingen database og ingen hemmeligheder.

## 5. Manifest, service worker og sidehoved

- Spil har **intet** eget web-manifest og **ingen** `apple-mobile-web-app-*`-tags. Portalens manifest (scope `/`) dækker alt.
- Spil registrerer **ingen** service worker. Kommer der en, er det én fælles på `/` i portalen.
- Content-Security-Policy i spillets HTML:
  `default-src 'self'; script-src 'self'; connect-src 'self'; style-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'`
  (tilføj kun det, spillet har brug for, fx `blob:` til `img-src` eller `worker-src 'self' blob:`). Ingen fremmede domæner.
- Åbn ikke nye vinduer eller faner (`target="_blank"`, `window.open`): det bryder ud af appen på iPad.

## 6. Sådan serveres spillet

- Spil i dette repo: mappen kommer automatisk med i containeren `mini-games` (se `Dockerfile` og `docs/nyt-spil.md`).
- Spil i eget repo: egen Coolify-app med domænet `https://stjaerspillet.dk/spil/<spil>` (uden skråstreg til sidst).
  Coolify (Traefik) sender `/spil/<spil>...` til appen og fjerner præfikset, så containeren serverer spillet fra `/`
  ligesom før. Den længste sti vinder, så appen går forud for `mini-games` på `/spil`.
- Serveren må ikke logge forespørgsler med cookies eller headers (`access_log off`): login-cookien sendes til alt på domænet.
- Svar med `Cache-Control: no-cache` på filer uden versionsnavn, så en ny udgave slår igennem med det samme.
- Spillet sættes på kortet med portalens miljøvariabel `FrontPage__Games__N__Url=/spil/<spil>/` (en sti, ikke en fuld adresse).

## 7. Ingen isolation mellem spil

Alle spil kører som samme "side" i browserens øjne: et spil kan læse andre spils lager og kalde portalens API som
spilleren. Derfor ligger der kun vores egne spil på domænet. Ingen tredjeparts-scripts, trackere eller annoncer.

## 8. Toppen: tilbage-pil og burgermenu

Alle spil har samme top, så børnene kender den fra spil til spil. Den kommer fra `shared/stjaer-top.js` og `shared/stjaer-top.css`.

- Øverst til venstre: tilbage-pilen. Den er altid synlig og går **ét skridt tilbage** (Martin 8/12-2026: børnene trykkede
  på den i en bane for at komme til spillets menu og landede på kortet):
  - Som udgangspunkt går den til kortet (`/`). Spil uden egen menu gør intet.
  - Har spillet en menu (vælg bane, sværhedsgrad), kalder det `StjaerTop.tilbage(fn)`, når barnet går ind i en bane, og
    `StjaerTop.tilbage(null)`, når spillets menu vises igen. Så går pilen til spillets menu inde i banen og til kortet fra menuen.
    `fn` gemmer spillet, før menuen vises, så intet går tabt. Ingen "Er du sikker?"-boks.
  - Kan kaldes før `start(...)` (toppen kan komme sent), og `start(top, { tilbage: fn })` virker også.
- Øverst til højre: burgermenuen. I den ligger spilleren, Skift spiller eller Log ind, lyd til/fra, spillets egne indstillinger
  og nederst altid "Til bykortet" (`/`), så man kan komme helt ud fra en bane.
- Ingen andre knapper i toppen, og ingen egen hjem-, lyd-, spiller- eller log ind-knap andre steder i spillet.
- Spillets egne indstillinger lægges i menuen som punkter (`punkter` i `start(...)` eller `StjaerTop.punkt({...})`): ikon + kort tekst.
  Et punkt med `taendt` er tænd/sluk og lader menuen stå åben; et punkt uden er en handling og lukker menuen.
- Lyd følger `stjaer:lyd-slukket` (punkt 3). Spil med egen lyd (fx Phaser) læser nøglen ved start og lytter på
  window-hændelsen `stjaer:lyd` (`e.detail.slukket`).
- Menuen sender window-hændelsen `stjaer:menu` (`e.detail.aaben`). Hold pause, mens den er åben, hvis spillet har tid eller fart.
- Spil i dette repo: `StjaerUI.start(document.getElementById("top"), { punkter: [...] })` (se `docs/nyt-spil.md`).
- Spil i eget repo henter de samme filer med relativ sti, da de ligger på samme domæne (`/spil/shared/`):
  `<link rel="stylesheet" href="../shared/stjaer-top.css" />`, `<script src="../shared/stjaer-top.js"></script>` og kalder
  `StjaerTop.start(null, { punkter: [...] })`. Uden element lægges toppen fast oven på spillet. Lokalt findes filerne ikke,
  så tjek `window.StjaerTop` først.

## Tjekliste før et spil går live

1. Åbn `/spil/<spil>/` og se i netværksfanen: ingen 404, ingen kald til andre domæner eller subdomæner.
2. Søg i koden efter `stjaerspillet.dk`, `="/`, `url(/`, `fetch("/`: kun `/sdk/stjaer.js` må være tilbage.
3. Søg efter `localStorage`, `sessionStorage`, `indexedDB`, `caches`: alle navne har spillets præfiks.
4. Intet manifest, ingen `serviceWorker`.
5. Log ind, skift spiller og gå hjem til kortet fra spillet: man kommer tilbage til `/spil/<spil>/` og bliver på domænet.
6. Toppen viser kun tilbage-pilen og burgermenuen, og lyd slukket på forsiden er også slukket i spillet.
7. Installér `stjaerspillet.dk` på en iPads hjemmeskærm, åbn spillet fra kortet: ingen browserbjælke.
