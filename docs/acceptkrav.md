# Acceptkrav

## PR 1: fundament

1. `shared/stjaer-ui.js` tegner en topbjælke med hjem til kortet, lyd til/fra og enten spillerens figur eller en log ind-knap.
   Navnet vises kun, hvis portalen sender det, og det indsættes som tekst.
2. Et tryk på figuren fører til "skift spiller"; et tryk på nøglen fører til login. Begge kommer tilbage til spillet.
3. Spillet kan spilles uden login, og når portalen er nede eller svarer med fejl.
4. `shared/stjaer-lyd.js` laver lyde i browseren uden lydfiler. Lyd kan slås fra, og valget huskes.
5. På telefon (390 x 844) og iPad (1024 x 768): ingen vandret scroll, alle knapper mindst 48 px og inde på skærmen, alle med `aria-label`.
6. Siden kører med en streng Content-Security-Policy uden fejl i konsollen.
7. Containeren (nginx, ikke-root, port 8080) svarer på `/health`, serverer spillet og `shared/`, og logger ikke forespørgsler.
8. CI kører licenstjek (npm-pakker, `vendor/`, eksterne adresser i HTML, Docker-images), tests og Docker-build for hvert spil.
9. `skabelon/` kan kopieres til et nyt spil, og `docs/nyt-spil.md` beskriver vejen til Coolify og kortet.
