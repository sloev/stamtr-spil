# Kapitel TEMPLATE — kopier denne fil og udfyld den

> **Pipeline:** 1) Kopiér denne fil til `docs/chapters/NN-dit-emne.md`.
> 2) Udfyld forskningsgrundlaget (fra `sloev/tree`, citeret i `lorenz-1932.md`-stilen)
>    og game-data JSON. 3) Kør `python3 tools/build_chapters.py` — scriptet validerer
>    og genererer `docs/content.js`. 4) Kapitlet dukker automatisk op i spillets
>    kapitelvælger, låst op når forrige kapitel er gennemført.

## Regler (håndhæves af build_chapters.py)

- **Ingen afklaring af åbne spørgsmål:** konklusionen SKAL indeholde ordet
  *uafklaret* / *uopklaret* / *forbliver åben*, hvis spørgsmålet er åbent.
- **Ingen definitiv far-udpegning:** sætninger som "X er (biologisk) far" må kun
  forekomme sammen med ordet *familie* (familieoplysning/hypotese) eller som
  *registreret/juridisk* far.
- Alle datoer, navne og dokumentreferencer SKAL findes i forskningsgrundlaget ovenfor.
- room er en af: `farm`, `street`, `coast`, `archive`. Puzzle-typer: `match`,
  `order`, `slot`, `route`.
- Ingen oplysninger om levende personer. Ingen private kilder.

---

# Kapitel NN — [titel] ([sted], [dato])

## Research basis

Based on the public, curated genealogy repository `sloev/tree`, pinned to tree
commit `be10c04ef78e790c7faee348b6e4e10237b81a86`.
Primary reference: `docs/chapters/lorenz-1932.md`.

Documented facts used in this chapter:
- (faktum 1 — med kilde/BSID hvis relevant)
- (faktum 2)

## What the player can learn

1. (læringsmål 1)
2. (læringsmål 2)

## Required conclusion

(hvad spilleren konkluderer — og hvad kapitlet NETOP IKKE konkluderer)

## Historical and visual boundaries

- (hvad er skematisk/fiktivt)
- (hvilke linjer er fiktionaliserede)
- (privatliv: hvad er udeladt)

## Open research question

(hvad forbliver åbent — eller "Ingen i dette kapitel")

## Game data

```game
{
  "id": "chNN",
  "order": NN,
  "title": "Kapitlets titel",
  "place": "Sted",
  "date": "Dato/periode",
  "room": "farm",
  "worldWidth": 640,
  "objective": "Hvad spilleren skal nå i kapitlet.",
  "intro": ["Åbningsstemning — 1-2 korte afsnit."],
  "epilogue": ["Afslutningsscenе — 2-4 afsnit."],
  "conclusion": "Konklusion med provenans-mærke [DOKUMENTERET]/[FAMILIEOPLYSNING]/[FORTOLKNING]. Skal indeholde 'uafklaret' hvis spørgsmålet er åbent.",
  "keepsake": { "id": "slug", "name": "Genstandens navn" },
  "notes": [
    "[DOKUMENTERET] Noter med kilde, der tilføjes lommebogen ved afslutning."
  ],
  "npcs": [
    {
      "id": "unik-id",
      "base": "woman",
      "name": "Personens navn",
      "x": 150,
      "look": { "hair": "#6b3a20", "cloth": "#7a4a52", "accent": "#d8c8a8", "boot": "#3a2c22", "skin": "#e8b088" },
      "dialog": ["Hvad personen siger ved første møde — 2-4 linjer."],
      "after": ["Ekstra linjer når kapitlets gåde er løst."]
    }
  ],
  "props": [
    { "type": "well", "x": 170 },
    { "type": "sign", "x": 640, "text": "STEDNAVN" }
  ],
  "hotspots": [
    {
      "id": "unik-hotspot",
      "x": 200,
      "label": "Kort navn",
      "prompt": "Undersøg …",
      "actions": [
        { "say": { "who": "Johannes", "lines": ["1-3 korte linjer."] } },
        { "puzzle": "puzzle-id" },
        { "note": "[FORTOLKNING] Valgfri note der gemmes med det samme." }
      ]
    }
  ],
  "puzzles": {
    "puzzle-id": {
      "type": "match",
      "title": "Gådens titel",
      "brief": "Kort instruktion.",
      "wrongFeedback": "Ved forkert svar.",
      "left":  [{ "id": "l1", "label": "Venstre chip" }],
      "right": [{ "id": "r1", "label": "Højre chip" }],
      "solution": [["l1", "r1"]],
      "success": ["Belønningslinjer efter løsning."],
      "note": "[DOKUMENTERET] Note der gemmes i lommebogen.",
      "successWho": "Johannes"
    }
  },
  "final": {
    "x": 645,
    "label": "Vejen videre",
    "requires": ["puzzle-id"],
    "lockedSay": ["Hvad der siges hvis gåden ikke er løst."],
    "say": ["Hvad der siges ved gennemførelse."]
  }
}
```

### Puzzle-referencer

- **match** — match venstre/chips til højre (maks 3+3). Felter: `left`, `right`,
  `solution` [[venstreId, højreId]], `wrongFeedback`.
- **order** — sortér kort i rækkefølge, flere runder tilladt. Felter: `rounds`
  [{`prompt`, `cards` [{id,label}], `solution` [ids], `wrongFeedback`}].
- **slot** — udfyld skabelon ved at skifte valg. Felter: `template` (med `{0}`,
  `{1}`…), `blanks` [{`options`, `correct`}], `wrongFeedback`.
- **route** — arkivrouting med tomme-but-plausible resultater. Felter: `steps`
  [{`prompt`, `options` [{id,label,correct?,outcome}]}].
