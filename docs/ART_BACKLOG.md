# SPOR — Art backlog

Working log of concrete art problems, what was fixed and what remains.
Created during the December 2026 art overhaul pass. Where a fix landed,
the entry is marked **[FIXED]** with the files touched; everything else is
prioritised work with acceptance criteria.

## P0 — Location identity (was the single biggest failure)

**Problem.** All 24 chapters shared 7 outdoor painters and 8 interior
painters with zero per-chapter variation. St. Croix rendered as a green
Danish meadow, Eldorado as brown dirt, Kimberley as a snowy Danish street,
Copenhagen 1807 as a winter street — each "fixed" only by a small signpost
prop. Evidence: screenshots of ch10/11/12 before the pass (green field +
"SLOB EXP. STATION" sign; snow-covered brick house + "KIMBERLEY" sign).

**Fix [FIXED].** A per-chapter `LOOKS` table in `docs/rooms.js`, keyed by
`V.chapterId` (exposed from `docs/engine.js` `worldView()`), drives:

- sky/ground/path/hill palettes and weather gates (`noSnow`, `night`,
  `day`, `noStars`) for every outdoor painter;
- a landmark pass (`LMARK`): palms + sugar-mill tower + field wall
  (St. Croix), yerba rows + araucaria + mission (Eldorado), headframe +
  iron shacks + mullock heaps + open pit (Kimberley), burnt gables +
  rampart cannon + smoke + ember glow (Copenhagen 1807), fortress tower +
  bastion + galeas (Fredrikstad, Helsingør, 1801), brick gables + print
  shop + gas lamps + lit windows (Copenhagen 1886), thatch barn + hawthorn
  + church (Fuglslev), heath mounds + peat stack + water mill + factory
  hall (Silkeborg), manor + stone gate + avenues + grain field
  (Vosnæsgaard, Herlufmagle);
- themed office interiors via `LOOKS[...].office`: cream/green tropical
  station (ch10, louvred window, ceiling fan, potted palm), adobe
  plantation office with paper bales (ch11), dark-green war commission
  with green baize + candles (ch13), blue-grey drawing office with map
  rack (ch15), wood-panelled print shop with type rack (ch16); the
  1932 register office keeps its own look;
- the archive reading room rebuilt: wainscot panelling, labelled book
  spines, tilted ladder, reading table with green banker's lamp, card
  cabinet with brass knobs, wall clock, light shaft, dust motes.

**Acceptance criteria.** Every chapter's main scene is identifiable from
art alone in a blind screenshot test; no chapter shows a sky/ground/landmark
that contradicts its place and date. Met for ch4, 8, 10-13, 15-18, 20, 22,
23; Danish defaults (ch1-3, 5-7) intentionally keep their original look.

## P1 — Set-piece sheet errors (magenta holes)

**Problem.** The background keyer used a loose "pinkish" test that ate pale
art connected to the magenta background: Helsingør cell 1 lost half its
bastion base, Herlufmagle cell 3 had holes through the grain field, cell 4
had streaks through both thatch roofs, minor specks in Silkeborg's
waterline.

**Fix [FIXED].** Tight keyer (magenta/salmon family only: `r-g > 50`,
`b-g >= -10`, `r > 150`) in `scripts/run_pack2_2x.py`, then re-normalized
at double cell resolution from the 1152×864 sources. Hole metrics after:
Helsingør c1 6736→16, Herlufmagle c3 10352→0, c4 1296→32 (block-4 px).
Interior magenta that remains is legitimate transparency (fence gaps, gate
bars, rigging).

## P1 — Resolution doubling of all spritesheets

**Fix [FIXED].** All 17 sheet PNGs now export at doubled logical cell size,
same block factor, magenta background:

| Sheet | Old cell | New cell | Old PNG | New PNG |
|---|---|---|---|---|
| setpieces 2×2 | 128×96 | 256×192 | 1024×768 | 2048×1536 |
| props 6×3 | 32×32 | 64×64 | 1536×768 | 3072×1536 |
| interiors 6×3 | 48×48 | 96×96 | 1152×576 | 2304×1152 |
| critters 4×6 | 16×12 | 32×24 | 512×576 | 1024×1152 |

- Pack-2 sheets (AI sources available) re-normalized from source → real
  added texture.
- Pack-1 sheets (no sources in repo) upscaled exactly, with restrained
  1-px mottle on the largest flat fields (palette-neighbour tones,
  deterministic seed) and grass tufts on outdoor ground strips. No roof
  banding — the art already carries roof texture; extra synthetic banding
  was tried and rejected as noise.
- Workshop sheet: the lost chest is drawn (heavy wood, iron straps, brass
  hasp, in-sheet palette) in cell 16 and the wash tub moved to cell 17,
  completing the prompt's 18-piece row.

**Acceptance criteria.** Silhouettes read at game size; no off-palette
pixels introduced (palette reuse enforced); no sheet below 2× cell spec.

## P1 — Johannes readability

**Fix [FIXED].** `tools/make_atlas.py`: fuller hair silhouette with a front
quiff, hair falling past the ear, and a short scarf tail with tapered tip
on the chest in all torso poses. Frame grid (12×20), frame order, walk
cycle indices and `validate()` rules untouched; `atlas.json` and
`sprites.js` regenerated via the generator. Verified in-game at 8× zoom.

## P2 — Remaining work (not yet done)

1. **NPC base redesign.** The 3 bases (man/woman/elder) at 12×20 are clean
   but generic; faces are 1-px eyes. A meaningful upgrade wants either
   larger frames (16×24 — requires engine frame-size plumbing,
   `atlas.json` meta and every dependent call checked) or 2-3 new bases
   (soldat with high collar and cap, arbepige with apron) plus per-chapter
   `base` fields in the chapter markdown and `build_chapters.py`
   validation. Palette variety already carries a lot; do bases before
   touching frame size.
2. **Critter sheet QA.** The toucan/mongoose rows still read poorly at
   game size (documented in the animals README before this pass). Redraw
   the four poses per animal against the per-row palettes; the 2x export
   is done, the maps need redrawing.
3. **Building variety inside themed chapters.** Landmarks carry identity,
   but the `house()` shells (Nybøl barn/house) still appear in themed
   chapters where a local building style would be better (e.g. yellow-
   brick Fuglslev farmhouse, half-timbered Herlufmagle stuehuse). Extend
   `B.*` building configs per look.
4. **Journal and UI artwork.** Dialogue boxes, journal pages and buttons
   are functional but plain (VT323 + boxes). The old processed
   journal/UI board was removed in the repo tidy-up and is still in git
   history if its frame/icon references are wanted. Readability must not
   regress.
5. **NPC prompt sheets.** `assets/spritesheets/npc/` (user-provided
   pipeline, zip + contact sheet) stays as-is; wiring the 9 documented
   bases into the runtime is a separate integration task with its own
   pivot/baseline verification.
6. **Sun position coherence.** The default sunset scenes put the sun at a
   fixed screen x regardless of cam; themed day scenes have no sun disc.
   A per-look sun/moon position would stabilise lighting direction.

## Rules this work follows

- Meaningful detail only: shape recognition, material definition, depth,
  lighting, atmosphere, historical character, readability.
- No global colour filters; each environment gets its own palette via
  `LOOKS`.
- Runtime contracts preserved: frame sizes, frame order, pivot/baseline,
  hotspot positions (themed offices keep door/stove/clock/desk/ledgers/
  window at the same x), nearest-neighbour scaling, offline caching.
