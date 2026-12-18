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
- room er en af: `farm`, `street`, `coast`, `archive`, `lango`, `nordenbro`, `dalsgaard` (interiører: se nederst). Puzzle-typer: `match`,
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

### Bygninger, stemning og liv

- **scenes** — interiører man kan gå ind i: `{"laden": {"title": "Laden", "room":
  "barn", "worldWidth": 320, "npcs": [], "hotspots": [], "critters": []}}`.
  Interiør-rum: `parlour`, `barn`, `birthroom`, `office`, `fishhouse`, `archive`, `langohouse`, `husmandshus`, `storstue`.
- **Døre** — en hotspot hvis sidste handling er `{"goto": "laden", "x": 40}`
  (`"main"` er stedet udenfor). Sæt `"kind": "door"`. Hver scene skal have en dør
  ind og en dør ud; `x` er hvor Johannes står efter døren.
- **kind** — `clue` (guld markør, standard), `ambience` (blå markør, bare stemning,
  forsvinder når den er set) eller `door` (pil).
- **Stemningstekster må gerne være digtede**, men noter (`note`) er kun til det,
  der står i kilderne — mærket [DOKUMENTERET] eller [FORTOLKNING].
- **critters** — dyr: `{"type": "hen"|"cat"|"dog"|"horse"|"cow"|"sheep"|"goose", "x": 200, "range": 30}`
  (`dy` løfter hesten op over båsen).
- **routine** — hvad en NPC gør, i løkke: `{"walk": x}`, `{"wait": s}`,
  `{"anim": "work"|"write"|"reach", "t": s, "face": 1|-1}`, `{"face": -1, "t": s}`.
  Uden rutine tripper NPC'en lidt omkring sin plads. Alle stopper og vender sig mod
  Johannes, når han kommer tæt på.
- `final.requires` må også nævne hotspot-id'er, der skal være set.
- **base** — NPC-krop: `man`, `woman`, `elder` (gammel kone), `oldman`, `soldier`, `maid`, og
  periodedragter `officer` (ca. 1800), `gentry` (forpagter 1790'erne), `lady` (herregårdskvinde
  1790'erne), `foged` (høj hat, lang frakke), `jurist` (høj hat, kjole), `frue` (1840'erne,
  klokkeskørt), `printer` (skjorteærmer og vest), `worker` (kasket, halstørklæde), `tropic` (solhat).
- **look.wear** — hvad NPC'en bærer: `beard`, `moustache`, `spectacles`, `hat`, `shawl`,
  `pipe`, `cane`, fx `"wear": ["beard", "cane"]`. Uden `wear` får hver NPC et fast
  standardvalg ud fra sit id; `[]` betyder intet ekstra.

## Eventyr-felter (valgfrie)

Disse felter gør et kapitel til et lille eventyr i stedet for kun en gåde.
Kapitel 01 (Nybøl) bruger dem alle og er det bedste eksempel.

- `items`: genstande Johannes kan bære: `{"stige": {"name": "Stigen", "desc": ["…"]}}`.
  De vises i lommen i kontrolbjælken; et tryk får Johannes til at se på dem.
  Ikoner (docs/engine/story.js `ICONS`): `knap`, `stige`, `ark`, `sten`, `aeg`.
- `button`: Johannes' tanker om messingknappen i dette kapitel (knappen er altid i lommen).
  Knappen har ingen kræfter og afgør intet historisk spørgsmål.
- Handlinger ud over say/puzzle/note/goto: `{"give": id}`, `{"take": id}`, `{"flag": navn}`,
  `{"climb": "loft", "x": 113}` / `{"climb": "ground"}`, `{"fx": "gust", "to": x, "dy": -50}`.
- Betingelser (`if`, `show`): `has`, `lacks`, `flag`, `noflag`, `solved`, `unsolved`, `met` —
  alle angivne skal gælde. Værdien kan være én streng eller en liste.
- Hotspot: `when` (liste af `{"if", "prompt", "actions"}`; første der passer bruges, ellers
  hotspottets egne `actions`), `show` (skjul hotspot), `level` (fx `loft`), `draw`
  (`{"icon", "dx", "dy", "if", "flutter"}` tegner genstanden i verden), kind `secret` (ingen markør).
- Scene: `levels` (`{"loft": {"dy": -52, "min": 112, "max": 296}}`), `hide`
  (`{"barnLadder": betingelse}` skjuler en malet del; se docs/rooms/).
- NPC: `react` (svar på det Johannes bærer eller har gjort; `{"if", "lines", "actions"}`,
  hver siges én gang), `chatter` (hverdagssnak, én replik per samtale, på skift).
  Opfundet hverdagssnak må ikke påstå noget om de virkelige personer.
- `goals`: målteksten skifter med historien: `[{"if": …, "text": "…"}]`.
