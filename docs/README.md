# SPOR — stamtr-spil

**SPOR — et eventyr gennem familiens fortid.** A fullscreen, late-90s-style pixel-art
point-and-click adventure in Danish. You are Johannes, a living descendant, and each
chapter lets you experience one history from the family's past — one history at a time.

Play: https://sloev.github.io/stamtr-spil/ (works offline after first load — PWA).

## The game

- **Fullscreen pixel art.** One canvas, logical resolution 320–360 × 180–280 px,
  integer-scaled with nearest-neighbour. Every scene, sprite and menu is drawn
  pixel-by-pixel at native resolution — no SVG, no photos, no smooth scaling.
- **Point-and-click, not platforming.** Tap/click to walk, tap people and objects to
  interact, dialog boxes, keepsakes, a pocket journal ("Lommebogen") and local saves.
- **Real puzzles with real stakes** (per the review): match census households,
  transcribe a birth-register entry, order events vs. documents, and route an archive
  search where wrong shelves return plausible-but-empty results.
- **Historical honesty as a rule, not a vibe.** Provenance tags ([DOKUMENTERET] /
  [FAMILIEOPLYSNING] / [FORTOLKNING]) in the journal; the game never names Lorenz's
  biological father and ends with the question open, exactly as the research requires.
- **One history at a time.** The chapter select ("Familiens historier") locks the next
  chapter until the previous one is completed; completed chapters stay replayable.

## Chapters (built from the family research)

| # | Kapitel | Tid/sted | Gåde |
|---|---------|----------|------|
| 01 | En pige på avlsgården | Nybøl, 5. nov. 1930 | Folketællingen: hvem hører til hvilken husstand |
| 02 | Klokken halv seks om morgenen | Egernsund, 12. jan. 1932 | Transskribér fødselsindførslen (nr. 4, kl. 05:30) |
| 03 | Tre datoer | Snogbæk, april–juli 1932 | Sortér hændelser og dokumenter (5.4. / 10.6. / 11.7.) |
| 04 | Hvor sagerne bor | Arkivet, nutiden | Arkivrouting med ærligt tomt resultat |
| 05 | Kongen af Langø | Langø, 1894/1911 | Øens tidslinje: køb, dæmning, ejerskifte, hæder |
| 06 | Husmændene i Nordenbro | Magleby, 1877–1915 | Ret dødsdatoen ud fra registret (24.4.1907, ikke 1904) |
| 07 | Tolv børn og et navn | Dalsgård, 1895 | Søskendes skæbner på tværs af verdensdele; navnet Gedde vs. Gjedde |
| 08 | Forpagteren på Vosnæsgaard | Vosnæsgaard/Skødstrup, 1792–1811 | Navnet Gaardsted gennem dokumenterne: forpagt, køb, bekræftelse, auktion (1796 vs. 1797 forbliver uafklaret) |
| 09 | Træets dybeste gren | Arkivet, nutiden | Match dokumenter med bevisværdi: huset 1289, lensbrevet 1477, vielsesbroen 1806/1811 |
| 10 | En underskrift fra St. Croix | Slob Experimental Station, St. Croix, 1915–1922 | Match kilderne: avisunderskriften 1918, USDA-rapporterne (Longfield Smith), spørgeskemabiografien 1944 |
| 11 | Junglejorden i Misiones | Eldorado, Argentina, 1923–1954 | Orden pionerens milepæle; match sporenes evidensstatus (kirkegårdssucesionen er et hverv, ikke slægtskab) |
| 12 | Forfatteren og diamantminen | Kimberley, Kaplandet, 1846–1934 | Sortér nedstamningen fra Salomon Gedde til Arends; rout arkivsøgningen (sporet er et spor, ikke et bevis) |
| 13 | Dommen efter kapitulationen | København, 1806–1817 | Sortér papirsporet: krigsrådet 1807, dødsdommen 16.11.1808, nåden jan. 1809, pensionen 12.2.1809 |
| 14 | Admiralens oldebarn | Arkivet, nutiden | Fra admiral Niels Juel til Sophie Rosenkrantz; adskil DBL-citater fra mærkede slutninger |
| 15 | Korttegnernes slægt | Fredrikstad–København, 1740–1829 | Match tre generationer korttegnere med deres katalogførte kort; Kartverket-sporet holder sig separat |
| 16 | Typografen fra København | København/Slagelse, 1857–1932 | Match erhvervene; sortér Aages fire stationer (fødestedet Hove/Høje/Høve forbliver uafklaret) |
| 17 | Sognefogederne i Fuglslev | Fuglslev, Djursland, ca. 1755–1922 | Sortér fire generationer; adskil beviser fra hypoteser (husstanden 1801; Visbeholm-manden holdes adskilt) |
| 18 | Fra møllen til Silkeborg | Hoven/Sønder Felding/Silkeborg, 1834–1931 | Sortér hedelægtens fire led; bevar datokonflikten (29.8. vs. 29.7.1852) — mølle-sporet er ikke alene et slægtskabsbevis |
| 19 | Dåben i Fredrikstad | Fredrikstad, juni 1778 (læst i nutiden) | Rout arkivsøgningen til originalen; match kildernes status; sortér sporet fra udtræk til original (dagstallet 4/14 og fødselsdatoen forbliver uafklaret) |
| 20 | Kaptajnen ved Kronens Regiment | Helsingør, 1778–1843 | Sortér nekrologens otte grader; match de tre brødres roller (Kartverket-attributionen holdes adskilt og uafklaret) |
| 21 | Stamtavlen og brevet | Arkivet, nutiden (1782–1913) | Match tre udsigters status; sortér kæden Christian → Ove Samuel; rout brevjagten (brevet af 17.2.1782 er endnu ikke fundet; Trankebar er familiefortælling) |
| 22 | Husstanden i 1801 | Fredrikstad, 1. februar 1801 | Sortér de seks døbte; match fraværenes spor; rout tællingen (Christian Carls og Benedictes dødsfald er hypoteser; moderens to datoer bevares) |
| 23 | Kaptajnens søn | Fredensborg–Vordingborg–Herlufmagle, 1808–1864 | Sortér juristens forløb; match kilderne (dag/måned/stavninger); rout Oringe-spørgsmålet — begravelsen før protokollen («paa Oringe» er ikke en patientindførsel) |
| 24 | Udnævnt efter døden | København–Fredrikstad–Augustenborg (læst i nutiden) | Sortér Salomons forløb inkl. udnævnelsen 28.1.1809 tre dage efter døden; match de tre stavninger; rout krigersporet (Lemmings register online — lazaretprotokollerne bestilles) |

Source of truth: `docs/chapters/lorenz-1932.md` (pinned to `sloev/tree` commit
`be10c04ef78e790c7faee348b6e4e10237b81a86`). Chapters 05–09 are pinned to
`sloev/tree` commit `bc2eaecd3b2ee69d54b3fe19b3500161e12406f1`. Chapters
10–15 are pinned to `sloev/tree` commit
`b7ddca5b6a897cec462cd578ac812748117602f5`. Chapters 16–18 are pinned to
`sloev/tree` commit `9d14892bb35196ed35e6584f3ae7d917642814fd`. Chapters
19–24 are pinned to `sloev/tree` commit
`88f913a819779cbc9ccef67501d5b057f34f0a11`.

## The chapter pipeline

Write a new chapter from source material in four steps:

1. `python3 tools/build_chapters.py --new "mit-emne" --order 5`
   → scaffolds `docs/chapters/05-mit-emne.md` from `docs/chapters/TEMPLATE.md`.
2. Fill in the research basis (from `sloev/tree`), the required sections, and the
   `game` JSON block (rooms, NPCs, hotspots, dialogs, one puzzle, final gate).
3. `python3 tools/build_chapters.py` — validates everything:
   - required sections present; room/puzzle/prop/NPC ids valid;
   - **honesty gates**: a chapter with an open research question must conclude with
     "uafklaret"/"uopklaret"/"forbliver åben"; definitive father-claims without
     provenance wording ("familie", "registreret", "føres … som far") fail the build;
   - puzzle/wiring integrity (final gate requires existing puzzles, etc.).
4. The script regenerates `docs/content.js` (auto-generated block between
   `===CHAPTERS:START/END===`). Commit and push — the chapter appears in the game.

CI-style check only: `python3 tools/build_chapters.py --check`.

Interface text (menus, buttons, toasts, puzzle hints) lives in `docs/chapters/ui.json`;
`engine.js` reads it through `tr('key')`, and the build fails if a key it uses is missing.

## Proofreading and fact-checking

All player-facing text (every chapter plus `ui.json`) round-trips through a spreadsheet:

1. `python3 tools/proofread.py export` → `proofreading/SPOR-tekster.xlsx` (one tab per
   chapter, one row per text, with a «Rettelse» and «Kommentar» column) plus reading
   copies `SPOR-tekster.md` / `.docx` that include each chapter's research basis and mark
   fact-bearing lines (◆). The folder is git-ignored: it is a snapshot to hand over.
2. The proofreader fills in «Rettelse» with the corrected full text.
3. `python3 tools/proofread.py apply returned.xlsx` (add `--dry-run` first to preview)
   writes each correction back into the chapter `.md` / `ui.json` in place. A row is only
   applied if the source still holds the exported text; renamed NPCs also update the
   speaker names, and slot-puzzle answers stay in step with their options. Rows that no
   longer match are listed for manual fixing. Then run `python3 tools/build_chapters.py`.

Needs `openpyxl` (and optionally `python-docx` for the Word copy).

## Architecture

```
docs/
  index.html      minimal fullscreen shell (no DOM UI)
  style.css       fullscreen canvas, pixelated, no scroll
  sprites.js      hand-drawn pixel sprite maps (Johannes + NPC bases)
  rooms.js        procedural pixel-art room painters + props
  content.js      AUTO-GENERATED chapters + hand-maintained UI strings
  engine.js       scaling, input, walk, dialogs, puzzles, journal, save
  chapters/       research + game data per chapter (source of truth)
  sw.js           offline cache (spor-v2)
tools/
  build_chapters.py   the pipeline (validate + generate, pure stdlib)
```

- Save: `localStorage` key `spor-adventure-v2` (versioned, no accounts).
- Scaling: uniform integer device-pixel scale; letterboxed centered canvas.
  Landscape only — on touch devices held portrait (where the OS cannot lock
  the orientation) the stage itself rotates 90°. Tested at 1280×720 and 1920×1080.
- Debug/test hooks: query params `?touch` (force touch UI), `?nofs` (never
  request fullscreen) and the secret `?all_completed` (every chapter selectable,
  for testing); plus `window.SPOR_DEBUG` (mode, dialog index, puzzle state, save).
