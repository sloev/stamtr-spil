# SPOR – spillet

Spillet serveres direkte fra denne mappe. Der er ingen build-kommando eller bundler.

## Lokal test
Kør fra repository-roden: python3 -m http.server 8000 --directory docs. Åbn derefter http://localhost:8000. Brug en HTTP-server; service workers virker ikke fra file://.

## GitHub Pages
Repository Settings → Pages → Build and deployment:
- Source: Deploy from a branch
- Branch: main
- Folder: /docs

Når Pages er aktiveret, er adressen https://sloev.github.io/stamtr-spil/.

## Kontroller
- Desktop: A/D eller piletaster, mellemrum for hop, E for at undersøge, J for journal.
- Mobil/tablet: touch-knapper. Hold ↑ ved stigen for at klatre op og ↓ for at klatre ned; slip knappen for at standse. Touch-rækken respekterer enhedens safe area.
- Fund gemmes i localStorage.
- Journalen kan eksporteres og importeres som JSON-spilfil.
- Manifest og service worker cacher spillets kernefiler efter første besøg.

## Indhold og sikkerhed
Kapitel 01 er baseret på offentligt publicerede forskningsspor i sloev/tree. Scenens landsby er en skematisk, ikke-målfast illustration og må ikke læses som et historisk kort. Journalens kildekort linker til de relevante forskningsspor. Biologisk faderskab fremstilles som uafklaret; juridisk registrering, folketællingskontekst og familieoplysning holdes adskilt.

Prototypen bruger ikke CORVAX, netværk, konti, analyse eller spilservere. Google Fonts er kun en visuel forbedring; systemfonte er fallback. Selve spillet kræver ikke skrifttype-download.

## Landsby

Den første landsby er integreret direkte i canvas-rendereren med huse, vinduer, døre, vand, hegn, stengærde, træer, blomster og en klatrebar stige med øvre repos. Landsbyens miljøformer tegnes som pixelprimitiver; atlaset er fortsat bevaret og bruges til græsteksturen.

## Artwork

See the [game asset library](ASSET_LIBRARY.md) for runtime integration status, review contact sheets, source provenance rules and the processed asset manifest. The extracted idle pose and six-frame walking loop are now used by the prototype and precached for offline play. These remain review assets pending final visual QA.


## Aktuel gameplay-status

Kapitel 01 har en evidensvurdering med tre mulige konklusioner og en separat arkiv-ruteudfordring med tre søgeveje. Begge udfordringer bevarer den åbne historiske konklusion: biologisk faderskab er ikke fastslået, og den konkrete 1932-sag er ikke fundet. Bevægelseskoden har jump-buffer/coyote-time, kantregistrering af hop og en stigeafstigning; disse ændringer er endnu ikke bekræftet gennem manuel browser- og enhedstest.


## Evidensbord og tidslinje

Journalen indeholder nu et første interaktivt evidensbord: spilleren kan klassificere hvert fund, flytte kort fra løse spor til et særskilt sammenligningsbord med træk-og-slip eller knap og gemme en foreløbig teori, som kan ændres. Tidslinjen skelner mellem folketællingens kildedato, fødselsdatoen og datoerne omtalt i registerets randnote. De tre kilder behandles som forskellige evidenstyper; prototypen påstår ikke, at de modsiger hinanden. Denne første version er endnu ikke en fuld grafisk tavle med forbindelseslinjer eller automatisk modsigelsesdetektion. Browser-, tastatur-, touch- og save-migrationstest mangler fortsat.
