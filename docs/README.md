# SPOR – spillet

Spillet serveres direkte fra denne mappe. Der er ingen build-kommando eller bundler.

## Aktuel status

Den offentligt tilgængelige browserprototype er en **ældre, researchbaseret forsøgsprototype** fra før SPORs nye retning. Den viser en skematisk Nybøl-landsby og Lorenz-sporet med kildekort, evidensvurdering og arkivvalg. Det er ikke den ønskede kerneoplevelse og skal ikke bruges som designmæssig målestok for det kommende spil.

Den nye retning er et pixel-art-eventyr med **Johannes, en nulevende efterkommer**, som hovedperson. Han bevæger sig ind i familiens fortid, udforsker virkelige familiesteder som levende spilverden, møder mennesker fra tidligere generationer og løser eventyrlige miljøgåder. Historien og stederne skal være forankret i research, men spilleren skal opleve eventyr, atmosfære og karakterer—not kildekritiske opgaver.

Se [produktplanen](PLAN.md) og [planen for adventure-vertical-slice](VERTICAL_SLICE_PLAN.md).

## Lokal test

Kør fra repository-roden: `python3 -m http.server 8000 --directory docs`. Åbn derefter `http://localhost:8000`. Brug en HTTP-server; service workers virker ikke fra `file://`.

## GitHub Pages

Repository Settings → Pages → Build and deployment:
- Source: Deploy from a branch
- Branch: main
- Folder: /docs

Når Pages er aktiveret, er adressen https://sloev.github.io/stamtr-spil/.

## Kontroller i den ældre prototype

- Desktop: A/D eller piletaster, mellemrum for hop, E for at undersøge, J for journal.
- Mobil/tablet: touch-knapper. Hold ↑ ved stigen for at klatre op og ↓ for at klatre ned.
- Fund gemmes lokalt i browserens localStorage.
- Journalen kan eksporteres og importeres som JSON-spilfil.
- Manifest og service worker cacher spillets kernefiler efter første besøg.

## Historisk integritet

Den gamle prototype gengiver Lorenz-sporet som et åbent historisk spørgsmål: biologisk faderskab fremstilles ikke som fastslået, og den konkrete 1932-sag hævdes ikke at være fundet. Den skematiske landsby er ikke et historisk kort.

I den nye version bruges research som grundlag for steder, personer, tidsperioder og fortællinger. Dokumenterede forhold skal fortsat kunne spores internt. Opdigtet dialog, rekonstruerede scener og fiktive forbindelser må ikke fremstilles som historiske fakta. Uafklarede spørgsmål skal forblive uafklarede. Private eller følsomme oplysninger om nulevende personer må ikke indgå.

## Næste udviklingsfokus

Første nye vertical slice skal etablere Johannes, en stærk overgang til fortiden, ét smukt og detaljeret familiested, et mindeværdigt møde, udforskning, en miljøgåde, en hemmelig passage og en fortællingskrog til næste kapitel. Evidensbordet og kildeklassifikation er ikke en del af den centrale spilsløjfe.
