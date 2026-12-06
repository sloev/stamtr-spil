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
- Mobil/tablet: touch-knapper.
- Fund gemmes i localStorage.
- Journalen kan eksporteres og importeres som JSON-spilfil.
- Manifest og service worker cacher spillets kernefiler efter første besøg.

## Indhold og sikkerhed
Dette første kapitel og alle tre spor er fiktive spilelementer, ikke dokumenterede personer eller hændelser fra slægtsprojektet. Virkeligt historisk indhold skal gennemgå kildekritisk, redaktionel og privatlivsmæssig kontrol som beskrevet i ../docs/PLAN.md.

Prototypen bruger ikke CORVAX, netværk, konti, analyse eller spilservere. Google Fonts er kun en visuel forbedring; systemfonte er fallback. Selve spillet kræver ikke skrifttype-download.

## Artwork

See the [game asset library](ASSET_LIBRARY.md) for runtime integration status, review contact sheets, source provenance rules and the processed asset manifest. The first extracted player pose is now used by the prototype and precached for offline play; it remains a static, unapproved review asset rather than a finished animation.
