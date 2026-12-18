# SPOR — spritesheets for chapters 25–27

The second prompt pack (`SPRITESHEET_PROMPTS_16_24.md`) covers chapters
16–24. Chapters 25–27 continue the world-history arc (Bangkok), the deep
archive arc (1657 / Kurland) and the source-conflict arc (Tyrstinggaard).
This file documents what was generated and what runs in the engine, in the
same format as the earlier packs.

## Coverage decisions

| Chapters | Decision |
|---|---|
| 25 Revisionskontoret i Bangkok | Set-piece sheet `bangkok_2x2`; runtime `LOOKS[ch25]` (humid river palette, muddy river band, palms) + **new landmark painters** `templeSpires` and `tramPoles`; themed office reuses the louvred-window keys (`winKind: 'louvred'`, fan, palm pot) with a new cream/teak wall palette |
| 26 Brevene fra 1657 | Set-piece sheet `moen_2x2`; runtime `LOOKS[ch26]` (Baltic palette) + **new landmark painter** `chalkCliffs`; reuses `fortressTowerFar` and `galeas`; interior stays the `parlour` code art |
| 27 To sæt årstal | Set-piece sheet `tyrsting_2x2`; runtime `LOOKS[ch27]` (east-Jutland palette) + **new landmark painter** `lakeFar`; reuses `avenue` and `grainField`; interior stays the `storstue` code art |

NPC bases stay on the existing set (`man`, `woman`, `elder`) with per-NPC
`look` palettes — the same call as chapters 19, 21, 22 and 24. Critters stay
on the runtime set; chapters 25–27 use none (the river city, the garrison
town and the farm are carried by the landmarks).

## Runtime art shipped with this pack (docs/rooms.js)

Four new landmark painters in the `LMARK` registry, all drawn in the shared
`band()` idiom at game pixel level:

- `templeSpires` — golden prang with chofa-tipped tiered roofs (Bangkok).
- `tramPoles` — six utility poles with crossarms and catenary wires that
  follow the camera at 0.92 parallax (Bangkok tramway).
- `chalkCliffs` — white chalk face with fissures and a green top rising
  from the Baltic band (Møn).
- `lakeFar` — far lake strip with reeds below the hills (Tyrsting).

Three new `LOOKS` entries give the chapters their palettes: `ch25` (humid
tropical sky, brown-green river band, `noHouses/noLamps` so the Egernsund
houses never appear), `ch26` (Baltic grey-blue sea, snowless garrison
street) and `ch27` (bright day over the lake hills, manor-avenue marks).
`ch25` also themes the Siam Electric office interior through
`LOOKS[ch25].office`.

## Set-piece sheets

Each sheet: 2 × 2 cells, cell 256 × 192 game px, block 4 → **2048 × 1536**,
flat `#FF00FF` background, foreground snapped to ≤ 28 colours per cell.
Generated from twelve 1152 × 864 sources (four cells per location), each
source resized to the 256 × 192 game grid, magenta-keyed, per-cell median-cut
quantized and re-exported at block 4 — the same spec as the December 2026
doubling pass.

### Sheet 18 — Bangkok (ch25)

1. Siam Electric office facade: two-storey colonial building, cream plaster,
   teak louvred upper shutters, wooden door centre, potted palms.
2. River quay: murky brown-green river, rice barge with bamboo canopy,
   mooring posts and crates, far temple roofs.
3. Tramway: early electric tram on rails under catenary poles, palms.
4. Water works: brick pumping station, tall iron standpipe, valve wheel.

### Sheet 19 — Møn / Baltic (ch26)

1. Garrison commandant house: whitewashed, red tile roof, door centre.
2. Chalk cliffs: white face, green top, rowboat on the grey-blue sea.
3. Bastion: earthwork rampart with turf cap and cannon through a wooden
   embrasure, palisade fence.
4. Courland manor: steep red tile roof, whitewashed walls, birches, fence.

### Sheet 20 — Tyrstinggaard (ch27)

1. Tenant farm house, 1875: whitewashed, red tile roof, stone well.
2. Lake with reeds, wooded hills behind (Brædstrup landscape).
3. Thatched barn beside harvested grain stooks, hay cart.
4. Emigrant quay: steamer seen from the side, trunks and crates on the pier.

### Generation notes

- Prompt constraints that mattered: the magenta background must fill only
  the space *outside* the scene — an earlier Bangkok quay source painted the
  river magenta and keyed itself transparent; Møn cliffs and Tyrsting farm
  rendered baked-in text labels ("Møens Klint", "1875") on first pass and
  were regenerated with the no-text clause.
- Sources: `scripts/art2527_src/*.png` (sandbox working set), packed by
  `scripts/pack2527.py` (same steps as `tools/normalize_sheet.py` with a
  per-cell adaptive palette).

## Status

**Draft / visual QA required.** Silhouettes read at game size; door hotspots
in chapter 25 use the street, not cell centres, so no cell alignment is
load-bearing. The runtime painters were checked with `node --check` and the
full build (`build_chapters.py --check`, 27 chapters).
