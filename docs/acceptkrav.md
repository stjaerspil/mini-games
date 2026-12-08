# Acceptkrav

## PR 1: fundament

1. `shared/stjaer-ui.js` tegner toppen (`shared/stjaer-top.js`): tilbage-pil til venstre (ét skridt tilbage: til spillets menu, når spillet har sagt det med `StjaerTop.tilbage(fn)`, ellers til kortet) og burgermenu til højre med spiller, Skift spiller eller Log ind, lyd til/fra, spillets egne punkter og altid "Til bykortet".
   Navnet vises kun, hvis portalen sender det, og det indsættes som tekst.
2. Et tryk på figuren fører til "skift spiller"; et tryk på nøglen fører til login. Begge kommer tilbage til spillet.
3. Spillet kan spilles uden login, og når portalen er nede eller svarer med fejl.
4. `shared/stjaer-lyd.js` laver lyde i browseren uden lydfiler. Lyd kan slås fra, og valget huskes.
5. På telefon (390 x 844) og iPad (1024 x 768): ingen vandret scroll, alle knapper mindst 48 px og inde på skærmen, alle med `aria-label`.
6. Siden kører med en streng Content-Security-Policy uden fejl i konsollen.
7. Containeren (nginx, ikke-root, port 8080) svarer på `/health`, serverer spillet og `shared/`, og logger ikke forespørgsler.
8. CI kører licenstjek (npm-pakker, `vendor/`, eksterne adresser i HTML, Docker-images), tests og Docker-build for hvert spil.
9. `skabelon/` kan kopieres til et nyt spil, og `docs/nyt-spil.md` beskriver vejen til Coolify og kortet.

## PR 2: Kirken, Klokkeringeren

1. Fire klokker med hver sin farve, sit symbol (hjerte, stjerne, sol, måne) og sin tone. Ingen tekst på skærmen.
2. Spillet viser et mønster, og barnet gentager det. Første runde er ét slag, og hver klaret runde gør mønsteret ét slag længere.
3. Hver klaret runde tænder et lys. Seks lys vinder: klokkerne ringer, duen flyver, og man kan spille igen.
4. Et forkert tryk koster ikke noget: klokken ryster, og samme mønster vises igen. Efter to fejl i samme runde lyser den rigtige klokke.
5. Tryk tæller ikke før start og mens mønsteret vises. "Hør igen" spiller mønsteret forfra.
6. Aldrig tre ens klokker i træk.
7. Klokkerne kan bruges med tastatur. Lyd kan slås fra i menuen.
8. Virker uden login og når portalen er nede. Telefon og iPad: ingen vandret scroll, alle knapper mindst 48 px.

## PR 3: Søen, Fiskeren

1. Krogen følger fingeren (eller markøren og piletasterne) med begrænset fart og bliver i vandet. Båden følger med.
2. Rører krogen en fisk eller et stykke affald, hales det op af sig selv, og begge spande vipper.
3. Fisk i fiskespanden tæller på tælleren øverst, og en ny fisk svømmer ind, så der altid er fire i søen.
4. Affald i skraldespanden får en åkande til at springe ud. Der er fem stykker affald, og der kommer ikke nyt.
5. Forkert spand koster ikke noget: spanden ryster, og fangsten slipper fri og får et øjeblik i fred for krogen.
6. Syv fisk vinder: anden hopper, og man kan spille igen. Ingen tid og ingen måde at tabe på.
7. Søen fylder hele skærmen: dybere på en telefon, bredere på en iPad. Drejes skærmen, fortsætter spillet med samme fangst.
8. Virker uden login og når portalen er nede. Telefon og iPad: ingen vandret scroll, alle knapper mindst 48 px.

## PR 4: Skolen, Regnehelten

1. Tavlen viser en opgave med tal og prikker: plus og minus på skift. Ved minus er de prikker, der trækkes fra, streget ud.
2. Barnet svarer ved at trykke æbler ned i kurven. Hvert æble giver en tone, der går ét trin op, og tallet på kurven tæller med. Et tryk på kurven lægger et æble tilbage.
3. Fluebenet tjekker svaret. Rigtigt svar giver en stjerne, svaret skrives på tavlen, og næste opgave kommer af sig selv.
4. En omgang er otte opgaver: plus og minus på skift. Det største tal i opgaven starter ved 10 og vokser til 16 i den sidste opgave. Træet har 16 æbler, og samme svar kommer ikke to gange i træk.
5. Forkert svar koster ikke noget: kurven ryster, og æblerne bliver liggende, så man kan rette. Efter to forkerte svar vises det rigtige antal som tomme pladser i kurven.
6. Otte stjerner vinder: uglen hopper, og man kan spille igen.
7. Æbler og kurv kan bruges med tastatur. Ingen ord på skærmen, kun tal.
8. Virker uden login og når portalen er nede. Telefon og iPad: ingen vandret scroll, alle knapper mindst 48 px.

## PR 5: Brugsen, Indkøbsturen

1. Indkøbssedlen viser én linje pr. vare: et billede og et tal. Hylden har seks varer, også nogle der ikke står på sedlen.
2. Barnet trykker varer fra hylden ned i vognen. Hver slags ligger i sin egen bunke med et tal, og et tryk på bunken lægger én tilbage. Hver vare giver en tone, der går ét trin op.
3. Fluebenet går til kassen. Passer vognen med sedlen, bipper kassen, alle linjer får et flueben, der kommer en stjerne, og næste seddel kommer af sig selv.
4. En omgang er seks sedler: dagligvarer, dagligvarer, pant (flasker og dåser i pantautomaten), dagligvarer og to gange bland selv-slik i slikposen. Antallet vokser fra 5 til 16 varer i alt, højst seks af samme vare.
5. Forkert vogn koster ikke noget: de linjer og bunker, der ikke passer, ryster og bliver røde, og varerne bliver liggende, så man kan rette. Efter to forkerte forsøg viser sedlen løbende et flueben ud for de linjer, der passer.
6. Seks stjerner vinder: pindsvinet hopper, og man kan spille igen.
7. Hylde og bunker kan bruges med tastatur. Ingen ord på skærmen, kun billeder og tal.
8. Virker uden login og når portalen er nede. Telefon og iPad: ingen vandret scroll, alle knapper mindst 48 px.

## PR 6: Tavernaen, Saftbaren

1. En gæst ved baren viser i en taleboble, hvilken farve saft den vil have. Der er fire flasker: rød, gul og blå saft og mælk.
2. Barnet hælder to gange i glasset, og farverne blandes: rød og gul giver orange, gul og blå giver grøn, rød og blå giver lilla, rød og mælk giver lyserød, blå og mælk giver lyseblå. Et tryk på glasset tømmer det.
3. Fluebenet rækker glasset frem. Rigtig farve: gæsten smiler, der kommer en stjerne og et brænde på bålet, og næste gæst kommer af sig selv.
4. En omgang er otte gæster: først to rene farver, så seks blandinger, hvor alle fem blandinger er med. Samme farve kommer ikke to gange i træk, og der kommer en ny gæst hver gang.
5. Forkert glas koster ikke noget: gæsten ryster på hovedet, og glasset bliver stående, så man kan tømme det og prøve igen. Efter to forkerte forsøg lyser de flasker, der skal bruges.
6. Otte stjerner tænder bålet, og man kan spille igen. Klaveret spiller Mester Jakob, en tone pr. tryk, når som helst.
7. Flasker, glas og klaver kan bruges med tastatur. Ingen ord på skærmen, kun farver og billeder.
8. Virker uden login og når portalen er nede. Telefon og iPad: ingen vandret scroll, alle knapper mindst 48 px.

## PR 7: Hallen, Trampolinspring

1. En gymnast hopper af sig selv på en trampolin foran Hallen. Trampolinen lyser grønt lige omkring hver landing.
2. Trykker barnet, mens den lyser (på trampolinen, hvor som helst på scenen eller med mellemrum), hopper hun et trin højere. Ingen tryk: et trin lavere. For tidligt tryk: samme højde. Højst ét tryk tæller pr. hop.
3. Der hænger en stjerne ved hvert af de otte trin, og en målestok med tallene 1 til 8. Hun tager stjernen, første gang hun når et nyt trin, og stjernerne mistes ikke, når hun falder.
4. Høje hop varer længere, og vinduet for et godt tryk bliver lidt smallere højt oppe (fra 0,22 til 0,14 sekund før og efter landingen).
5. Otte stjerner vinder: hun laver salto i hvert hop, og man kan spille igen. Man kan ikke tabe.
6. Ingen ord på skærmen, kun tal på målestokken. Virker uden login og når portalen er nede. Telefon og iPad: ingen vandret scroll, alle knapper mindst 48 px.

## PR 8: Børnehaven, Hulebyggeren

1. På legepladsen foran Børnehaven står en hule tegnet som stiplede omrids. Under den står en kasse med brikker: skrå pinde (hver sin vej), en kort og en lang pind, tæppe, lagen, pude, kasse, dæk og flag.
2. Barnet trækker en brik op på den plads, der har samme form, og den bliver liggende. Man kan også trykke på brikken og så på pladsen. Hver brik giver en tone, der går ét trin op.
3. En omgang er seks huler med 3, 4, 5, 6, 7 og 8 brikker: tipi, tipi med tæppe, lagentelt, lagentelt med flag, tipi med dæk og pude, og en hule på kasser. De sidste tre har en eller to brikker i kassen, der ikke skal bruges. Kassen blandes hver gang.
4. En forkert brik koster ikke noget: den ryster og hopper tilbage i kassen. Sluppet ved siden af hulen hopper den bare tilbage. Efter to forkerte i samme hule lyser den plads, den valgte brik passer på.
5. Når hulen er færdig, kommer en stjerne, et barn kører forbi på løbecykel og ringer med klokken, og næste hule kommer af sig selv. Seks stjerner vinder, og man kan spille igen. Man kan ikke tabe.
6. Brikker og pladser kan bruges med tastatur. Ingen ord på skærmen. Virker uden login og når portalen er nede. Telefon og iPad: ingen vandret scroll, alle knapper mindst 48 px.

## PR 9: Bakkegården, Pixelmaleren

1. Bakkegården er et kontorfællesskab: øverst står huset som på bykortet, og på kontorets store skærm står et lille pixelbillede. Under den står barnets computer med hvide felter, og på hver side tre farver (rød, gul, blå, grøn, brun og sort).
2. Barnet vælger en farve og trykker på felterne for at male billedet af. Et tryk med samme farve gør feltet hvidt igen. Hver farve har sin egen tone.
3. Billedet er færdigt, så snart alle felter passer, også de hvide: skærmene bliver grønne, der kommer en stjerne, og næste billede kommer af sig selv.
4. En omgang er seks billeder: stjerneskud 3x3, hjerte 4x4, hus 4x4 med to farver, træ 5x5 med to farver, computer og robot 5x5 med tre farver.
5. Man kan ikke tabe. Efter tre forkerte tryk på samme billede får de felter, der ikke passer, en rød stiplet ramme.
6. Seks stjerner vinder, og man kan spille igen. Felter og farver kan bruges med tastatur. Ingen ord på skærmen. Virker uden login og når portalen er nede. Telefon og iPad: ingen vandret scroll, alle knapper mindst 48 px.

7. Bakkegården øverst er tegnet efter fotos af den rigtige gård, som på bykortet (portalens `kort.js`): røde mursten, sort sokkel, lyst falstag, hvide trapezkviste, højt glasparti og buede staldvinduer.

## Ét domæne: alle spil under /spil/

1. Alle spil serveres fra én container på `https://stjaerspillet.dk/spil/<spil>/`; det fælles ligger på `/spil/shared/`.
2. `/spil/<spil>` uden skråstreg sender videre til `/spil/<spil>/`, og `/spil/` sender til kortet.
3. Spillene henter portalens hjælper fra `/sdk/stjaer.js` og har ingen adresser med domæne i koden.
4. `docs/spil-regler.md` beskriver reglerne for alle spil, og `tests/regler.test.mjs` håndhæver dem i CI.
5. Lyd slået fra i portalen er også slået fra i spillene (fælles nøgle `stjaer:lyd-slukket`).
